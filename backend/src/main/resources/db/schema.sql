-- Safe to run on every start: creates only what is missing.

CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  phone         VARCHAR(15)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER','ADMIN')),
  active        BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash CHAR(64) PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS addresses (
  id      BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name    VARCHAR(100) NOT NULL,
  phone   VARCHAR(15)  NOT NULL,
  line1   VARCHAR(200) NOT NULL,
  line2   VARCHAR(200) NOT NULL DEFAULT '',
  city    VARCHAR(80)  NOT NULL,
  state   VARCHAR(80)  NOT NULL,
  pincode CHAR(6)      NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);

CREATE TABLE IF NOT EXISTS categories (
  id         BIGSERIAL PRIMARY KEY,
  slug       VARCHAR(80)  NOT NULL UNIQUE,
  name       VARCHAR(80)  NOT NULL,
  image_url  VARCHAR(500) NOT NULL DEFAULT '',
  sort_order INT          NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id          BIGSERIAL PRIMARY KEY,
  slug        VARCHAR(160) NOT NULL UNIQUE,
  name        VARCHAR(160) NOT NULL,
  brand       VARCHAR(80)  NOT NULL DEFAULT '',
  category_id BIGINT       NOT NULL REFERENCES categories(id),
  moment      VARCHAR(20)  NOT NULL DEFAULT '',
  description TEXT         NOT NULL DEFAULT '',
  details     TEXT         NOT NULL DEFAULT '',
  mrp         INT          NOT NULL CHECK (mrp > 0),
  price       INT          NOT NULL CHECK (price > 0),
  image_url   VARCHAR(500) NOT NULL DEFAULT '',
  active      BOOLEAN      NOT NULL DEFAULT TRUE,
  sold_count  INT          NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CHECK (mrp >= price)
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);

CREATE TABLE IF NOT EXISTS product_images (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        VARCHAR(500) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_product_images ON product_images(product_id);

CREATE TABLE IF NOT EXISTS product_variants (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label      VARCHAR(40) NOT NULL,
  stock      INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sort_order INT NOT NULL DEFAULT 0,
  active     BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (product_id, label)
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS coupons (
  code         VARCHAR(20) PRIMARY KEY,
  kind         VARCHAR(10) NOT NULL CHECK (kind IN ('PERCENT','FLAT')),
  value        INT NOT NULL CHECK (value > 0),
  min_order    INT NOT NULL DEFAULT 0,
  max_discount INT,
  usage_limit  INT,
  used_count   INT NOT NULL DEFAULT 0,
  once_per_customer BOOLEAN NOT NULL DEFAULT TRUE,
  active       BOOLEAN NOT NULL DEFAULT TRUE,
  expires_on   DATE
);

-- Added later, so it is written to also upgrade shops that already exist.
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS show_on_site BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS orders (
  id             BIGSERIAL PRIMARY KEY,
  order_no       VARCHAR(24) NOT NULL UNIQUE,
  user_id        BIGINT NOT NULL REFERENCES users(id),
  request_id     VARCHAR(60) NOT NULL,
  status         VARCHAR(20) NOT NULL,
  payment_method VARCHAR(10) NOT NULL CHECK (payment_method IN ('COD','ONLINE')),
  payment_status VARCHAR(12) NOT NULL CHECK (payment_status IN ('PENDING','PAID','REFUND_DUE','REFUNDED')),
  subtotal       INT NOT NULL,
  discount       INT NOT NULL,
  shipping       INT NOT NULL,
  total          INT NOT NULL,
  coupon_code    VARCHAR(20),
  ship_name      VARCHAR(100) NOT NULL,
  ship_phone     VARCHAR(15)  NOT NULL,
  ship_address   VARCHAR(600) NOT NULL,
  courier        VARCHAR(80)  NOT NULL DEFAULT '',
  tracking_no    VARCHAR(80)  NOT NULL DEFAULT '',
  razorpay_order_id   VARCHAR(60) UNIQUE,
  razorpay_payment_id VARCHAR(60),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at   TIMESTAMPTZ,
  UNIQUE (user_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at);

CREATE TABLE IF NOT EXISTS order_items (
  id            BIGSERIAL PRIMARY KEY,
  order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    BIGINT NOT NULL REFERENCES products(id),
  variant_id    BIGINT NOT NULL REFERENCES product_variants(id),
  name          VARCHAR(160) NOT NULL,
  variant_label VARCHAR(40)  NOT NULL,
  image_url     VARCHAR(500) NOT NULL,
  price         INT NOT NULL,
  qty           INT NOT NULL CHECK (qty > 0)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS order_events (
  id         BIGSERIAL PRIMARY KEY,
  order_id   BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status     VARCHAR(20)  NOT NULL,
  note       VARCHAR(300) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id);

CREATE TABLE IF NOT EXISTS return_requests (
  id            BIGSERIAL PRIMARY KEY,
  order_item_id BIGINT NOT NULL UNIQUE REFERENCES order_items(id),
  user_id       BIGINT NOT NULL REFERENCES users(id),
  kind          VARCHAR(10)  NOT NULL CHECK (kind IN ('RETURN','EXCHANGE')),
  reason        VARCHAR(500) NOT NULL,
  qty           INT NOT NULL CHECK (qty > 0),
  exchange_variant_id BIGINT REFERENCES product_variants(id),
  refund_amount INT NOT NULL DEFAULT 0,
  status        VARCHAR(12)  NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','APPROVED','REJECTED','COMPLETED')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tours (
  id          BIGSERIAL PRIMARY KEY,
  slug        VARCHAR(160) NOT NULL UNIQUE,
  title       VARCHAR(160) NOT NULL,
  destination VARCHAR(80)  NOT NULL,
  theme       VARCHAR(20)  NOT NULL,
  start_city  VARCHAR(80)  NOT NULL,
  days        INT NOT NULL CHECK (days BETWEEN 1 AND 60),
  mrp         INT NOT NULL,
  price       INT NOT NULL CHECK (price > 0),
  child_price INT NOT NULL CHECK (child_price >= 0),
  image_url   VARCHAR(500) NOT NULL DEFAULT '',
  summary     TEXT NOT NULL DEFAULT '',
  inclusions  TEXT NOT NULL DEFAULT '',
  exclusions  TEXT NOT NULL DEFAULT '',
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (mrp >= price)
);

CREATE TABLE IF NOT EXISTS tour_days (
  id          BIGSERIAL PRIMARY KEY,
  tour_id     BIGINT NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  day_no      INT NOT NULL,
  title       VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  UNIQUE (tour_id, day_no)
);

CREATE TABLE IF NOT EXISTS departures (
  id           BIGSERIAL PRIMARY KEY,
  tour_id      BIGINT NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  depart_on    DATE NOT NULL,
  seats_total  INT NOT NULL CHECK (seats_total > 0),
  seats_booked INT NOT NULL DEFAULT 0,
  CHECK (seats_booked BETWEEN 0 AND seats_total),
  UNIQUE (tour_id, depart_on)
);

CREATE TABLE IF NOT EXISTS bookings (
  id             BIGSERIAL PRIMARY KEY,
  booking_no     VARCHAR(24) NOT NULL UNIQUE,
  user_id        BIGINT NOT NULL REFERENCES users(id),
  request_id     VARCHAR(60) NOT NULL,
  tour_id        BIGINT NOT NULL REFERENCES tours(id),
  departure_id   BIGINT NOT NULL REFERENCES departures(id),
  status         VARCHAR(20) NOT NULL,
  payment_method VARCHAR(10) NOT NULL CHECK (payment_method IN ('LATER','ONLINE')),
  payment_status VARCHAR(12) NOT NULL CHECK (payment_status IN ('PENDING','PAID','REFUND_DUE','REFUNDED')),
  adults         INT NOT NULL CHECK (adults > 0),
  children       INT NOT NULL CHECK (children >= 0),
  total          INT NOT NULL,
  contact_name   VARCHAR(100) NOT NULL,
  contact_phone  VARCHAR(15)  NOT NULL,
  notes          VARCHAR(500) NOT NULL DEFAULT '',
  razorpay_order_id   VARCHAR(60) UNIQUE,
  razorpay_payment_id VARCHAR(60),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, request_id)
);

CREATE TABLE IF NOT EXISTS travellers (
  id         BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  age        INT NOT NULL CHECK (age BETWEEN 0 AND 120)
);

CREATE TABLE IF NOT EXISTS reviews (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating     INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body       VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE TABLE IF NOT EXISTS enquiries (
  id         BIGSERIAL PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  phone      VARCHAR(15)   NOT NULL,
  email      VARCHAR(160)  NOT NULL DEFAULT '',
  subject    VARCHAR(200)  NOT NULL,
  message    VARCHAR(2000) NOT NULL,
  handled    BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscribers (
  email      VARCHAR(160) PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media (
  id           UUID PRIMARY KEY,
  content_type VARCHAR(40) NOT NULL,
  data         BYTEA NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

// Change your business details here. They appear across the whole website.
export const SITE = {
  name: 'Mizaat',
  // Leave a value empty to hide it from the website.
  phone: '',
  whatsapp: '', // digits only with country code, for example 919876543210
  email: '',
  address: '',
  hours: '10 am to 6 pm, Monday to Saturday',
  instagram: '',
  facebook: '',
  youtube: '',
}

export const MOMENTS = [
  { id: 'wedding', label: 'Wedding guest', photo: 'https://images.unsplash.com/photo-1746372283841-dbb3838f9935' },
  { id: 'festive', label: 'Festive', photo: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b' },
  { id: 'everyday', label: 'Everyday', photo: 'https://images.unsplash.com/photo-1693023656257-87c142566ad3' },
  { id: 'gifting', label: 'Gifting', photo: 'https://images.unsplash.com/photo-1575989762363-c7ce0137427a' },
  { id: 'travel', label: 'Travel', photo: 'https://images.unsplash.com/photo-1673505705680-36437a06ee27' },
]

const women = (word) => `/shop?category=women&q=${word}`
const pic = (id) => `https://images.unsplash.com/photo-${id}`

// Kinds of women's wear. q is a word that every such product has in its name or description.
export const WOMEN_TYPES = [
  { label: 'Sarees', q: 'saree', to: women('saree'), photo: pic('1614940685083-c5409b57da6e') },
  { label: 'Kurtas', q: 'kurta', to: women('kurta'), photo: pic('1745313452052-0e4e341f326c') },
  { label: 'Lehengas', q: 'lehenga', to: women('lehenga'), photo: pic('1649930055986-ca57250a7fd4') },
  { label: 'Co-ord sets', q: 'co-ord', to: women('co-ord'), photo: pic('1768033976371-0e4ef195dfa2') },
  { label: 'Suits and Anarkalis', q: 'suit', to: women('suit'), photo: pic('1668371679302-a8ec781e876e') },
  { label: 'Dresses', q: 'dress', to: women('dress'), photo: pic('1760287363878-1a09af715b80') },
  { label: 'Jewellery and juttis', to: '/shop?category=jewellery-footwear', photo: pic('1777980808039-c8be538797f0') },
]

export const WOMEN_BUDGETS = [
  { label: 'Under ₹1,500', to: '/shop?category=women&max=1499', photo: pic('1759840278381-bf7d5e332050') },
  { label: 'Under ₹2,500', to: '/shop?category=women&max=2499', photo: pic('1765529374927-052599af9c82') },
  { label: 'Under ₹5,000', to: '/shop?category=women&max=4999', photo: pic('1770838447151-05a876cdee3d') },
  { label: '₹5,000 and above', to: '/shop?category=women&min=5000', photo: pic('1759906760638-eeffcb471e53') },
]

export const THEMES = [
  { id: 'hills', label: 'Hills' },
  { id: 'beach', label: 'Beach' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'backwaters', label: 'Backwaters' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'pilgrimage', label: 'Pilgrimage' },
]

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]

import { Component } from 'react'

/** If any page crashes, visitors see this message instead of a white screen. */
export default class ErrorScreen extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="empty" role="alert">
        <h1>This page stopped working</h1>
        <p>Reload to try again. Your cart is saved on this device.</p>
        <button className="btn" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    )
  }
}

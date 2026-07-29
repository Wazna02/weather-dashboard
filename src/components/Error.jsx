export default function Error({ message }) {
  return (
    <div className="error-box">
      <span className="error-icon">⚠️</span>
      <p>{message}</p>
    </div>
  )
}

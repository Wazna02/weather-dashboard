export default function ErrorMessage({ message }) {
  return (
    <p className="error-box" role="alert">
      {message}
    </p>
  )
}

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className="spinner-wrap"
      style={fullScreen ? { minHeight: '100vh' } : undefined}
      role="status"
    >
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}

// components/Loading.jsx - shown while data is loading. With "error" it shows the problem instead.
const Loading = ({ error }) => (
  <div className="py-16 text-center text-muted" role="status">
    {error ? <p className="text-error">{error}</p> : <span className="loading loading-spinner text-primary" aria-label="Loading" />}
  </div>
);

export default Loading;

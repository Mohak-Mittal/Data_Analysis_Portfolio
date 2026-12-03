export function Loader({ height }: { height: number }) {
  return <div className="loader" style={{ height }} role="status"><span /><span className="sr-only">Loading visualisation</span></div>;
}

import { Chart3D } from '../ChartControls/Chart3D';
import type { MatrixDataset } from '../../data/analytics';
export default function ThreeDSurfaceChart({ data }: { data: MatrixDataset }) { return <Chart3D data={data} kind="surface" />; }

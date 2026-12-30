import { ProduceCut3D } from './cut3d/ProduceCut3D';
import type { ProduceCut3DProps } from './cut3d/types';

export type TomatoCut3DProps = Omit<ProduceCut3DProps, 'kind'>;

export function TomatoCut3D(props: TomatoCut3DProps) {
  return <ProduceCut3D kind="tomato" {...props} />;
}

export default TomatoCut3D;

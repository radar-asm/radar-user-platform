declare module "react-simple-maps" {
  import type { CSSProperties, ReactNode } from "react";

  export interface GeographyFeature {
    rsmKey: string;
    properties: Record<string, unknown>;
  }

  export function ComposableMap(props: {
    projection?: string;
    projectionConfig?: {
      scale?: number;
      center?: [number, number];
      rotate?: [number, number, number];
    };
    width?: number;
    height?: number;
    style?: CSSProperties;
    children?: ReactNode;
  }): ReactNode;

  export function Geographies(props: {
    geography: string | object;
    children: (props: {
      geographies: GeographyFeature[];
    }) => ReactNode;
  }): ReactNode;

  export function Geography(props: {
    geography: GeographyFeature;
    onClick?: () => void;
    title?: string;
    style?: {
      default?: CSSProperties;
      hover?: CSSProperties;
      pressed?: CSSProperties;
    };
  }): ReactNode;
}

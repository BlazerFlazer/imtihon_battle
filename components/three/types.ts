// Kept free of three.js imports: the lightweight Scene3D wrapper imports from here.
export type SceneFrameloop = 'always' | 'never';

export interface SceneProps {
  /** 'never' pauses rendering while the scene is off screen or the tab is hidden. */
  frameloop: SceneFrameloop;
  /** Called once after the first frame is on screen. */
  onReady: () => void;
  /** Fixed pose, no motion: used to render the static placeholder images. */
  still?: boolean;
}

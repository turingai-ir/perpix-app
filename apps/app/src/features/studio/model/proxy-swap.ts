interface SwapFacts {
  /** The session already plays the preview copy. */
  fromProxy: boolean;
  /** The preview copy is on the device. */
  proxyReady: boolean;
  playing: boolean;
}

/**
 * Whether a video's session is made again from its preview copy now. Never while playing: the new session
 * needs a moment to load and seek, and the picture would drop out under the sound.
 */
export const swapsToProxy = ({ fromProxy, proxyReady, playing }: SwapFacts) =>
  !fromProxy && proxyReady && !playing;

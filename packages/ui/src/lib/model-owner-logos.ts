import alibaba from "../assets/model-owners/alibaba.svg";
import anthropic from "../assets/model-owners/anthropic.svg";
import blackForestLabs from "../assets/model-owners/black-forest-labs.svg";
import bria from "../assets/model-owners/bria.svg";
import bytedance from "../assets/model-owners/bytedance.svg";
import deepseek from "../assets/model-owners/deepseek.svg";
import google from "../assets/model-owners/google.svg";
import heygen from "../assets/model-owners/heygen.svg";
import ideogram from "../assets/model-owners/ideogram.svg";
import imagineArt from "../assets/model-owners/imagine-art.svg";
import kling from "../assets/model-owners/kling.svg";
import lightricks from "../assets/model-owners/lightricks.svg";
import meta from "../assets/model-owners/meta.svg";
import midjourney from "../assets/model-owners/midjourney.svg";
import minimax from "../assets/model-owners/minimax.svg";
import openai from "../assets/model-owners/openai.svg";
import pixverse from "../assets/model-owners/pixverse.svg";
import prunaAi from "../assets/model-owners/pruna-ai.svg";
import runway from "../assets/model-owners/runway.svg";
import sourceful from "../assets/model-owners/sourceful.svg";
import vidu from "../assets/model-owners/vidu.svg";
import xai from "../assets/model-owners/xai.svg";

/** `turn` only suits marks that look the same all around; a letter or a face must stay upright. */
export type ModelOwnerMotion = "turn" | "sway" | "pop";

export interface ModelOwnerLogoData {
  src: string;
  /** A single-colour mark, which takes the text colour. */
  mono?: boolean;
  motion: ModelOwnerMotion;
}

/** By the `model_owner` of the API. */
export const MODEL_OWNER_LOGOS: Readonly<Record<string, ModelOwnerLogoData>> = {
  ALIBABA: { src: alibaba, motion: "sway" },
  ANTHROPIC: { src: anthropic, mono: true, motion: "pop" },
  BLACK_FOREST_LABS: { src: blackForestLabs, mono: true, motion: "pop" },
  BRIA: { src: bria, mono: true, motion: "pop" },
  BYTE_DANCE: { src: bytedance, motion: "pop" },
  DEEP_SEEK: { src: deepseek, motion: "sway" },
  GOOGLE: { src: google, motion: "pop" },
  HEYGEN: { src: heygen, motion: "sway" },
  IDEOGRAM: { src: ideogram, mono: true, motion: "pop" },
  IMAGINE_ART: { src: imagineArt, mono: true, motion: "pop" },
  K_LING_AI: { src: kling, motion: "turn" },
  LIGHT_TICKS: { src: lightricks, mono: true, motion: "sway" },
  META: { src: meta, motion: "sway" },
  MID_JOURNEY: { src: midjourney, mono: true, motion: "sway" },
  MINI_MAX: { src: minimax, motion: "pop" },
  OPEN_AI: { src: openai, mono: true, motion: "turn" },
  PIX_VERSE: { src: pixverse, motion: "pop" },
  PRUNA_AI: { src: prunaAi, motion: "sway" },
  RUNWAY: { src: runway, mono: true, motion: "pop" },
  SOURCE_FUL: { src: sourceful, mono: true, motion: "pop" },
  VIDU: { src: vidu, motion: "sway" },
  X_AI: { src: xai, mono: true, motion: "pop" },
};

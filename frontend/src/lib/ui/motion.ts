import type { Transition, Variants } from "framer-motion";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fastTransition: Transition = { duration: 0.16, ease };
const baseTransition: Transition = { duration: 0.22, ease };

export const drawerOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: fastTransition },
  exit: { opacity: 0, transition: fastTransition }
};

export const drawerPanelVariants: Variants = {
  hidden: { x: "-100%" },
  visible: { x: 0, transition: baseTransition },
  exit: { x: "-100%", transition: baseTransition }
};

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

// Register plugins once, here.
gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, useGSAP);

export { gsap, ScrollTrigger, ScrambleTextPlugin, useGSAP };

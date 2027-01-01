import network from "../../../public/go_once.network.json" with { type: "json" };
import { makeChat } from "../../../server/chat.js";
import { counter } from "../../../server/visitor.js";

const chat = makeChat({ key: process.env.GEMINI_API_KEY, origin: "https://go-once-flame.vercel.app", network, counter });

export const POST = chat.post;
export const OPTIONS = chat.options;

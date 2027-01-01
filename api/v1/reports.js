import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { getCache } from "@vercel/functions";
import { makeReports } from "../../server/reports.js";
import { counter } from "../../server/visitor.js";

const FILE = "reports.json";

const store = {
  async read() {
    const file = await get(FILE, { access: "private", useCache: false });
    if (!file) return { reports: [], tag: null };
    return { reports: await new Response(file.stream).json(), tag: file.blob.etag };
  },
  async write(reports, tag) {
    try {
      await put(FILE, JSON.stringify(reports), { access: "private", contentType: "application/json", addRandomSuffix: false, ...(tag ? { allowOverwrite: true, ifMatch: tag } : {}) });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      throw error;
    }
  },
};

const reports = makeReports({ store, counter, cache: getCache({ namespace: "reports" }), origin: "https://go-once-flame.vercel.app", secret: process.env.GEMINI_API_KEY ?? "" });

export const GET = reports.get;
export const POST = reports.post;

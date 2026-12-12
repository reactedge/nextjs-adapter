"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseSourcePath = exports.storePath = void 0;
const node_path_1 = __importDefault(require("node:path"));
const storeName = process.env.STORE_NAME?.trim() || "reactedge";
exports.storePath = node_path_1.default.join(process.cwd(), "../reactedge", storeName);
exports.releaseSourcePath = node_path_1.default.join(exports.storePath, "release", "source");

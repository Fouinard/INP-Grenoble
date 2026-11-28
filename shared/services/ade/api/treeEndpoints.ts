import { AppError } from "@/shared/errors/AppError";
import { httpRequest } from "@/shared/utils/http";
import Logger from "../../logger/Logger";
import { ADESessionParams } from "../types/session.types";
import { TreeExpandParams, TreeRequestParams, TreeRequestResponse } from "../types/tree.types";
import { buildBaseUrl } from "./constants";

export async function expandTreeNode(params: TreeExpandParams): Promise<TreeRequestResponse> {

    Logger.info(`Expanding ${params.nodeType} (id = ${params.nodeId})`);
    const baseUrl = buildBaseUrl(params);
    const key = params.nodeType === "category" ? "category" : "branchId";
    let step = `${key}=${params.nodeId}&expand=false&forceLoad=false&reload=false&scroll=0`

    const response = await httpRequest(
        `${baseUrl}/jsp/standard/gui/tree.jsp?${step}`,
        {
            headers: {
                "Authorization": "Basic " + params.credentials,
                "Referer": params.referer || `${baseUrl}/jsp/standard/direct_planning.jsp`,
                "Content-Type": "application/x-www-form-urlencoded",
                "Cookie": params.cookieString,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
            method: "GET",
            credentials: "omit"
        }
    );

    let buffer: ArrayBuffer;
    try {
        buffer = await response.arrayBuffer();
    } catch (e) {
        throw new AppError('NETWORK', 'Failed to read response body', {cause: e});
    }

    return { currentUrl: `${baseUrl}/jsp/standard/gui/tree.jsp?${step}`, htmlResponseBuffer: buffer };
}

export async function selectTreeNode(params: TreeRequestParams): Promise<TreeRequestResponse> {
    Logger.info(`Selecting node (id = ${params.nodeId})`);
    const baseUrl = buildBaseUrl(params);
    let step = `selectId=${params.nodeId}&reset=false&forceLoad=false&scroll=0`

    const response = await httpRequest(
        `${baseUrl}/jsp/standard/gui/tree.jsp?${step}`,
        {
            headers: {
                "Authorization": "Basic " + params.credentials,
                "Referer": params.referer || `${baseUrl}/jsp/standard/direct_planning.jsp`,
                "Content-Type": "application/x-www-form-urlencoded",
                "Cookie": params.cookieString,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",

            },
            method: "GET",
            credentials: "omit"
        }
    );

    let buffer: ArrayBuffer;
    try {
        buffer = await response.arrayBuffer();
    } catch (e) {
        throw new AppError('NETWORK', 'Failed to read response body', {cause: e});
    }

    return { currentUrl: `${baseUrl}/jsp/standard/gui/tree.jsp?${step}`, htmlResponseBuffer: buffer };
}

export async function fetchTreeRootEndpoint(params: ADESessionParams): Promise<TreeRequestResponse> {
    Logger.info(`Fetching tree root endpoint`);
    const baseUrl = buildBaseUrl(params);

    const response = await httpRequest(
        `${baseUrl}/jsp/standard/gui/tree.jsp`,
        {
            headers: {
                "Authorization": "Basic " + params.credentials,
                "Referer": `${baseUrl}/jsp/standard/direct_planning.jsp`,
                "Content-Type": "application/x-www-form-urlencoded",
                "Cookie": params.cookieString,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
            method: "GET",
            credentials: "omit"
        }
    );

    let buffer: ArrayBuffer;
    try {
        buffer = await response.arrayBuffer();
    } catch (e) {
        throw new AppError('NETWORK', 'Failed to read response body', {cause: e});
    }

    return { currentUrl: `${baseUrl}/jsp/standard/gui/tree.jsp`, htmlResponseBuffer: buffer };
}
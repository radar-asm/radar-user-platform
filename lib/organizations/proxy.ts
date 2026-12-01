import { z } from "zod";
import { NextResponse } from "next/server";
import { apiUrl } from "@/helpers/dictionary";
import { getOrganizationErrorMessage } from "@/lib/organizations/contracts";

type ValidatedRequestBody<T> =
  | { success: true; data: T }
  | { success: false; response: NextResponse };

export async function readValidatedRequestBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
  errorCode: string,
): Promise<ValidatedRequestBody<z.output<TSchema>>> {
  const rawBody: unknown = await request.json().catch(() => null);
  const parsedBody = schema.safeParse(rawBody);
  if (!parsedBody.success) {
    return {
      success: false,
      response: NextResponse.json(
        { error: errorCode, message: z.treeifyError(parsedBody.error) },
        { status: 400 },
      ),
    };
  }

  return { success: true, data: parsedBody.data };
}

export function organizationProxyErrorResponse(
  value: unknown,
  status: number,
  errorCode: string,
  fallback: string,
): NextResponse {
  return NextResponse.json(
    {
      error: errorCode,
      message: getOrganizationErrorMessage(value, fallback),
    },
    { status },
  );
}

export function organizationApiUrl(
  path: string,
  parameter: string,
  value: string,
): URL {
  const url = new URL(path, apiUrl);
  url.searchParams.set(parameter, value);
  return url;
}

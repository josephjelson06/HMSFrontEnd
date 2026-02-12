import type { NextRequest } from "next/server";
import { handleApiRequest } from "@/server/api/proxy";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    path?: string[];
  }>;
};

async function routeHandler(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  return handleApiRequest(request, params.path ?? []);
}

export async function GET(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

export async function OPTIONS(request: NextRequest, context: RouteContext) {
  return routeHandler(request, context);
}

import { redirect } from "next/navigation";

export default async function JoinInvitePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = decodeURIComponent(code)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  redirect(
    normalized
      ? `/rooms?dialog=join&code=${encodeURIComponent(normalized)}`
      : "/rooms?dialog=join"
  );
}

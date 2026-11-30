import { redirect } from "next/navigation";

export default async function DevToolsIndex({ params }: PageProps<"/[lang]/tools/dev">) {
  const { lang } = await params;
  redirect(`/${lang}/tools/dev/json`);
}

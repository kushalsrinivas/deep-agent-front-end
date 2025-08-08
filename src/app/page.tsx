import ChatApp from "~/components/ChatApp";
import { auth } from "~/server/auth";
import { redirect } from "next/navigation";

export default async function Page() {
  const session = await auth();
  if (!session?.user) {
    redirect("/api/auth/signin");
  }
  return (
    <div className="flex h-screen flex-col">
      <ChatApp userId={session.user.id} />
    </div>
  );
}

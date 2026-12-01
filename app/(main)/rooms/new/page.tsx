import { redirect } from "next/navigation";

export default function NewRoomPage() {
  redirect("/rooms?dialog=create");
}

import { deleteById } from "@/../lib/deleteById";

export async function DELETE(request: Request) {
  return deleteById(request, "attachments");
}
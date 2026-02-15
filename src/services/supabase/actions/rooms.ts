"use server"

import z from "zod";
import { createRoomSchema } from "../schemas/rooms";
import { create } from "domain";
import { error } from "console";
import { getCurrentUser } from "../lib/getCurrentUser";
import { createClient } from "../client";
import { redirect } from "next/navigation";
import { createAdminClient } from "../server";

export async function createRoom(unsafeData: z.infer<typeof createRoomSchema>
    
) {
    const { success, data } = createRoomSchema.safeParse(unsafeData);
    if (!success) {
        return {error: true, message: "Invalid data"}
    }

    const user = await getCurrentUser();
    if(user == null) {
        return {error: true, message: "User not authenticated"}
    }

    const supabase = createAdminClient()

    const { data: room, error: roomError} = await supabase
        .from("chat_room")
        .insert({ name: data.name, is_public: data.isPublic })
        .select("id")
        .single()
    
    if(roomError || room == null) {
        return { error: true, message: "Could not create room"}
    }

    const { error: membershipError } = await supabase
        .from("chat_room_member")
        .insert({ chat_room_id: room.id, member_id: user.id })
    
    if(membershipError) {
        return { error: true, message: "Could not add user to room"}
    }

    redirect(`/rooms/${room.id}`)
}
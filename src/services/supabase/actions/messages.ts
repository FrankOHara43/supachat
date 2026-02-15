"use server"

import { get } from "http"
import { getCurrentUser } from "../lib/getCurrentUser"
import { createAdminClient } from "../server"

export type Message = {
    id: string
    text: string
    created_at: string
    author_id: string
    author: {
        name: string
        image_url: string | null
    }
}

export async function sendMessage(data: { text: string; roomId: string }): Promise<
    | { error: false; message: Message }
    | { error: true; message: string }
> {
    const user = await getCurrentUser()
    if (user == null) {
        return {error: true, message: "user not authenticated"}
    }

    if (!data.text.trim()) {
        return {error: true, message: "message cannot be empty"}
    }
    const supabase = await createAdminClient()

    const { data: membership, error: membershipError } = await supabase
        .from("chat_room_member")
        .select("member_id")
        .eq("chat_room_id", data.roomId)
        .eq("member_id", user.id)
        .single()
    if (membershipError || !membership) {
        return {error: true, message: "user is not a member of the chat room"}
    }
    const { data:message, error } = await supabase.from("message").insert({
        text: data.text.trim(),
        chat_room_id: data.roomId,
        author_id: user.id,
    })
    .select(
        "id, text, created_at, author_id, author:user_profile (name, image_url)"
    )
    .single()
    if (error || !message) {
        return {error: true, message: "Failed to send message"}

    }

    return {
    error: false,
    message: {
        ...message,
        author: message.author?.[0] ?? {
            name: "Unknown",
            image_url: null
        }
    }
}

}
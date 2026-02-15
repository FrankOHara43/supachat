"use client"

import { ChatInput } from "@/components/chat-input"
import { ChatMessage } from "@/components/chat-message"
import { Message } from "@/services/supabase/actions/messages"
import { createClient } from "@/services/supabase/client"
import { RealtimeChannel } from "@supabase/supabase-js"
import { useEffect, useState } from "react"
import { set } from "zod"


export function RoomClient({
    room, user, messages
}: {
        user: {
            id: string
            name: string
            image_url: string | null
        }
        room: {
            id: string
            name: string
        }
        messages: Message[]
    }) {
    return (

    <div className="container mx-auto h-screen-with-header border border-y-0 flex
    flex-col">
        <div className="flex items-center justify-between gap-2">
        <div className="p-4 border-b">
            <h1 className="text-2xl font-bold">{room.name}</h1>
            <p className="text-muted-foreground text-sm">
                0 online
                {/* {connectedusers} */}
                </p>
                </div>
            <InviteUserModal roomId={room.id} />
            </div>
            <div className="grow overflow-y-auto flex flex-col-reverse"
                style={{
                    scrollbarWidth: "thin",
                    scrollbarColor: "var(--border) transparent",
                }}
            >
                <div>
                    {messages.toReversed().map((message) => (
                        <ChatMessage key={message.id} {...message} />
                    ))}
                </div>

            </div>
            <ChatInput roomId={room.id} />
    </div>
    )
}

function InviteUserModal({ roomId }: { roomId: string }) {
    return null
}

function useRealtimeChat({
    roomId,
    userId
}: {
        roomId: string
        userId: string
    }) {
    // const [channel, setChannel] = useState<RealtimeChannel>()
    const[connectedusers, setConnectedUsers] = useState(1)

    useEffect(() => {
        const supabase = createClient()
        const newChannel = supabase.channel(`room:${roomId}: messages`, {
            config: {
                private: true,
                presence: {
                    key: userId,
                }
            }
        })
        newChannel.on("presence", { event: "sync" }, () => {
        setConnectedUsers(Object.keys(newChannel.presenceState()).length)
        })
            .subscribe(status => {
                if (status !== "SUBSCRIBED") return

                newChannel.track({userId})
            })
        return () => {
            newChannel.untrack()
            newChannel.unsubscribe()
        }

    },[roomId, userId])
}


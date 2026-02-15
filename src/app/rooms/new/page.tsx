"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Link } from "lucide-react"
import { createRoomSchema } from "@/services/supabase/schemas/rooms"
import { createRoom } from "@/services/supabase/actions/rooms"
import { toast } from "sonner"



type FormData = z.infer<typeof createRoomSchema>

export default function NewRoomPage() {
    const form = useForm<FormData>({
      mode: "onChange",
    defaultValues: {
      name: "",
      isPublic: false,
      },
      resolver: zodResolver(createRoomSchema),
  })

  async function handleSubmit(data: FormData) {
    const { error, message } = await createRoom(data)
    
    if (error) {
      toast.error(message)
    }
  }

    return (
        <div className="container mx-auto px-4 py-8">
            <Card className="w-full max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle>New Room</CardTitle>
                        <CardDescription>Create a new chat room
                        </CardDescription>
                </CardHeader>
                <CardContent>
                <form onSubmit={form.handleSubmit(handleSubmit)}>
                        <FieldGroup>
                            <Controller
                                name="name"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                                        <Input {...field}
                                            id={field.name}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.error && (
                                            <FieldError errors={[fieldState.error]}/>
                                        )}
                                    </Field>

                                )}
                            />
                            <Controller
                                name="isPublic"
                                control={form.control}
                                render={({ field }) => (
                                <Field orientation="horizontal">
                                 <Checkbox
                                    id="isPublic"
                                   checked={field.value}
                                    onCheckedChange={(checked) =>
                                    field.onChange(checked === true)
                                 }
                                        />
                                        <FieldContent>
      <FieldLabel className="font-normal"htmlFor="isPublic">Public Room</FieldLabel>
    </FieldContent>
                                    </Field>
  )}
                            />
                            <Field
  orientation="horizontal"
  className="w-full gap-3"
>
  <Button
    type="submit"
    className="flex-1"
    disabled={form.formState.isSubmitting}
  >
    Create Room
  </Button>

  <Button
    type="button"          // IMPORTANT: prevents form submit
    variant="outline"
    asChild
    className="shrink-0"
    disabled={form.formState.isSubmitting}
  >
    <Link href="/">Cancel</Link>
  </Button>
</Field>

                  
                            

                        
                </FieldGroup>
                    
                    </form>
            </CardContent>
            </Card>
            </div>
  )
}

-- RLS policies for chat_room_member and chat_room

-- Allow users to read their own membership rows
CREATE POLICY "Allow users to read their own membership" ON public.chat_room_member
FOR SELECT
TO authenticated
USING ( (select auth.uid()) = member_id );

-- Allow users to add themselves to public chat rooms
CREATE POLICY "Allow users to join public rooms" ON public.chat_room_member
FOR INSERT
TO authenticated
WITH CHECK (
  (select auth.uid()) = member_id
  AND EXISTS (
    SELECT 1 FROM public.chat_room WHERE id = chat_room_id AND is_public = true
  )
);

-- Allow users to remove themselves from rooms
CREATE POLICY "Allow users to leave their rooms" ON public.chat_room_member
FOR DELETE
TO authenticated
USING ( (select auth.uid()) = member_id );

-- Allow authenticated users to read all public chat rooms
CREATE POLICY "Allow read of public rooms" ON public.chat_room
FOR SELECT
TO authenticated
USING ( is_public = true );

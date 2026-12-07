"use client";

import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

export default function LogoutBtn() {

    const supabase = createClient();

    const router = useRouter();


    const logoutHandler = async () => {
        const { error } = await supabase.auth.signOut()

        if (error) {
            toast.error(error.message)
        }
        else {
            toast.success("Logout successfully")
            router.push('/');
        }
    }


    return (
        <Button onClick={logoutHandler} variant={"destructive"} className={'w-full'}>Log Out</Button>
    )
}

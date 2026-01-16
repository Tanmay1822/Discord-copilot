import { createClient } from '@/utils/supabase/server'
import { BotConfigForm } from './bot-config-form'

export default async function Home() {
    const supabase = await createClient()

    // Fetch the first configuration
    // We explicitly fetch single() to get one object. 
    // If the table is empty, this returns an error. The user prompt says they inserted a row.
    const { data, error } = await supabase
        .from('bot_configurations')
        .select('*')
        .single()

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <h1 className="text-2xl font-bold text-red-500">Error Fetching Configuration</h1>
                <p className="text-muted-foreground">{error.message}</p>
                <p className="text-sm">Make sure you have inserted an initial row in <code>bot_configurations</code>.</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold tracking-tight">Discord Copilot Admin</h1>
                <p className="text-muted-foreground mt-2">Update your bot's personality and permissions.</p>
            </div>

            <BotConfigForm config={data} />
        </div>
    )
}

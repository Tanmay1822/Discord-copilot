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
        <div className="container mx-auto px-4 py-12 md:py-24">
            <div className="mb-12 text-center space-y-4">
                <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-600 pb-2">
                    Discord Copilot Admin
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
                    Fine-tune your AI companion's personality, permissions, and behavior settings in real-time.
                </p>
            </div>

            <BotConfigForm config={data} />
        </div>
    )
}

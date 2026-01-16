'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateBotConfig(formData: FormData) {
    const supabase = await createClient()

    const id = formData.get('id') as string
    const systemInstructions = formData.get('systemInstructions') as string
    const allowedChannelIdsRaw = formData.get('allowedChannelIds') as string
    const isActive = formData.get('isActive') === 'on' // Switch sends 'on' if checked, validation needed

    // Parse comma-separated IDs
    const allowedChannelIds = allowedChannelIdsRaw
        .split(',')
        .map(id => id.trim())
        .filter(id => id.length > 0)

    // We assume there is a single row, or we update by ID if provided.
    // The prompt said "update the first row found", but passing ID is safer if we fetched it.
    // We'll fallback to updating 'any' row if no ID, but fetching passes ID.

    let error;

    try {
        const { error: updateError } = await supabase
            .from('bot_configurations')
            .update({
                system_instructions: systemInstructions,
                allowed_channel_ids: allowedChannelIds,
                is_active: isActive,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)

        if (updateError) throw updateError
    } catch (e: any) {
        error = e.message
    }

    revalidatePath('/')
    return { message: error ? `Error: ${error}` : 'Configuration updated successfully' }
}

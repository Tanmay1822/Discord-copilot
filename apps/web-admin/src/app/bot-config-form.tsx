'use client'

import { useState } from 'react'
import { useToast } from "@/components/ui/use-toast"
import { updateBotConfig } from "./actions"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"

interface BotConfig {
    id: string
    system_instructions: string
    allowed_channel_ids: string[]
    is_active: boolean
}

export function BotConfigForm({ config }: { config: BotConfig }) {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)

    // We can use form action directly or wrap it to handle toast
    async function handleSubmit(formData: FormData) {
        setLoading(true)
        const result = await updateBotConfig(formData)
        setLoading(false)

        if (result.message.startsWith('Error')) {
            toast({
                variant: "destructive",
                title: "Error",
                description: result.message,
            })
        } else {
            toast({
                title: "Success",
                description: result.message,
            })
        }
    }

    return (
        <form action={handleSubmit}>
            <input type="hidden" name="id" value={config.id} />
            <Card className="w-full max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Bot Configuration</CardTitle>
                    <CardDescription>Manage your Discord Copilot settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">

                    <div className="space-y-2">
                        <Label htmlFor="systemInstructions">Bot Instructions</Label>
                        <Textarea
                            id="systemInstructions"
                            name="systemInstructions"
                            defaultValue={config.system_instructions}
                            placeholder="You are a helpful assistant..."
                            className="min-h-[150px]"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="allowedChannelIds">Allowed Channel IDs (comma separated)</Label>
                        <Input
                            id="allowedChannelIds"
                            name="allowedChannelIds"
                            defaultValue={config.allowed_channel_ids?.join(', ')}
                            placeholder="123456789, 987654321"
                        />
                    </div>

                    <div className="flex items-center space-x-2">
                        <Switch
                            id="isActive"
                            name="isActive"
                            defaultChecked={config.is_active}
                        />
                        <Label htmlFor="isActive">Bot Enabled</Label>
                    </div>

                </CardContent>
                <CardFooter>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5"
                    >
                        {loading ? 'Saving...' : 'Save Configuration'}
                    </Button>
                </CardFooter>
            </Card>
        </form>
    )
}

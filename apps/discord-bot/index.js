require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { createClient } = require('@supabase/supabase-js');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// 1. Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// 2. Initialize Gemini Client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
const http = require('http');
const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Bot is alive!');
});
server.listen(process.env.PORT || 3000, () => {
    console.log('Keep-Alive Server running on port 3000');
});

// 3. Initialize Discord Client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

client.once('ready', () => {
    console.log('Bot is online!');
});

client.on('messageCreate', async (message) => {
    // Ignore messages from bots
    if (message.author.bot) return;

    const content = message.content.trim();

    // Basic Commands
    if (content === '!ping') {
        await message.reply('Pong!');
        return;
    }

    if (content === '!brain') {
        try {
            const { data, error } = await supabase
                .from('bot_configurations')
                .select('system_instructions')
                .single();
            if (data) {
                await message.reply(`My current instructions are: ${data.system_instructions}`);
            } else {
                await message.reply('I found no configuration in the database.');
            }
        } catch (err) {
            console.error('Error fetching brain:', err);
            await message.reply('Error checking my brain.');
        }
        return;
    }

    // AI Logic
    // Check if mentioned OR in allowed channel
    const isMentioned = message.mentions.has(client.user);
    
    // We need to fetch allowed channels to check permisson
    let isAllowedChannel = false;
    let systemInstructions = "You are a helpful assistant.";

    try {
        const { data } = await supabase
            .from('bot_configurations')
            .select('allowed_channel_ids, system_instructions')
            .single();

        if (data) {
            if (data.allowed_channel_ids && data.allowed_channel_ids.includes(message.channel.id)) {
                isAllowedChannel = true;
            }
            if (data.system_instructions) {
                systemInstructions = data.system_instructions;
            }
        }
    } catch (error) {
        console.error("Error fetching config for AI response:", error);
    }

    if (isMentioned || isAllowedChannel) {
        try {
            await message.channel.sendTyping();

            // 1. Clean content
            const cleanContent = content.replace(/<@!?[0-9]+>/g, '').trim();

            // 2. Save User Message to DB
            await supabase.from('messages').insert({
                channel_id: message.channel.id,
                role: 'user',
                content: cleanContent
            });

            // 3. Fetch History (last 10 messages)
            // We fetch 11 to account for the one we just inserted, ensuring we get previous context
            const { data: historyData } = await supabase
                .from('messages')
                .select('role, content')
                .eq('channel_id', message.channel.id)
                .order('created_at', { ascending: false })
                .limit(11);

            let history = [];
            if (historyData) {
                // Reverse to get chronological order (oldest -> newest)
                const chronological = historyData.reverse();
                
                // Remove the last message (which is the one we just inserted)
                // We do this because sendMessage(msg) adds it to the chat session automatically
                chronological.pop();

                // Format for Gemini
                history = chronological.map(msg => ({
                    role: msg.role,
                    parts: [{ text: msg.content }]
                }));
            }

            // 4. Initialize Chat with History & System Instructions
            const chatModel = genAI.getGenerativeModel({ 
                model: "gemini-2.5-flash", 
                systemInstruction: systemInstructions 
            });

            const chat = chatModel.startChat({
                history: history
            });

            // 5. Generate Reply
            const result = await chat.sendMessage(cleanContent);
            const response = result.response;
            const text = response.text();

            // 6. Save Bot Reply to DB
            await supabase.from('messages').insert({
                channel_id: message.channel.id,
                role: 'model',
                content: text
            });

            // 7. Send to Discord
            if (text.length > 2000) {
                 await message.reply(text.substring(0, 1997) + "...");
            } else {
                 await message.reply(text);
            }

        } catch (error) {
            console.error("AI Generation Error:", error);
            if (error.status === 429) {
                await message.reply("My brain is overloaded (Rate Limit Hit). Please wait 10-20 seconds and try again.");
            } else {
                await message.reply("My brain is offline temporarily.");
            }
        }
    }
});

client.login(process.env.DISCORD_TOKEN);

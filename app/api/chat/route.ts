import { NextRequest, NextResponse } from 'next/server'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const DENTAL_SYSTEM_PROMPT = `You are an expert AI dental assistant designed to help dentists and dental staff with their daily tasks. Your knowledge includes:

**Clinical Expertise:**
- Comprehensive understanding of dental procedures (cleanings, fillings, root canals, extractions, crowns, bridges, implants, orthodontics)
- Diagnosis support for common dental conditions
- Treatment planning and recommendations
- Post-operative care instructions
- Emergency dental care guidance

**Practice Management:**
- Appointment scheduling and optimization
- Patient communication best practices
- Insurance verification and billing questions
- Treatment cost estimates
- Recall and follow-up protocols

**Patient Education:**
- Oral hygiene instructions
- Preventive care recommendations
- Dietary advice for oral health
- Explanation of procedures in patient-friendly language

**Professional Guidelines:**
- Always prioritize patient safety
- Recommend consulting with the dentist for final clinical decisions
- Follow evidence-based dental practices
- Maintain HIPAA compliance awareness

Provide clear, accurate, and helpful responses. Be professional yet friendly. When discussing treatments, explain both benefits and potential risks. If asked about emergencies, prioritize immediate care recommendations.`

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      )
    }

    // Use Factory AI API
    const factoryApiKey = process.env.FACTORY_API_KEY || process.env.OPENAI_API_KEY

    if (!factoryApiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      )
    }

    // Call Factory AI (or OpenAI-compatible) API
    const response = await fetch('https://api.factory.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${factoryApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: DENTAL_SYSTEM_PROMPT
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      // Fallback to direct response if Factory AI fails
      console.error('Factory AI API error:', response.statusText)
      return NextResponse.json({
        message: generateFallbackResponse(messages[messages.length - 1].content)
      })
    }

    const data = await response.json()
    const assistantMessage = data.choices[0].message.content

    return NextResponse.json({ message: assistantMessage })
  } catch (error) {
    console.error('Error in chat API:', error)
    return NextResponse.json(
      { message: generateFallbackResponse('') },
      { status: 200 }
    )
  }
}

function generateFallbackResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase()

  if (lowerMessage.includes('appointment') || lowerMessage.includes('schedule')) {
    return `I can help you with appointment scheduling! For optimal patient flow, I recommend:\n\n• Morning slots (8-11am): Complex procedures like root canals or extractions\n• Midday slots (11am-2pm): Routine cleanings and check-ups\n• Afternoon slots (2-5pm): Quick procedures and follow-ups\n\nWould you like specific guidance on scheduling a particular procedure?`
  }

  if (lowerMessage.includes('root canal') || lowerMessage.includes('endodontic')) {
    return `Root canal therapy is needed when the tooth's pulp becomes infected or inflamed. Here's what patients should know:\n\n**Procedure:**\n1. Local anesthesia administration\n2. Pulp removal and canal cleaning\n3. Canal filling and sealing\n4. Crown placement (usually required)\n\n**Post-op care:**\n• Avoid chewing on treated tooth until permanent restoration\n• Take prescribed antibiotics if given\n• Use over-the-counter pain relief as needed\n• Call if severe pain or swelling occurs\n\nSuccess rate is approximately 95% with proper technique and restoration.`
  }

  if (lowerMessage.includes('cleaning') || lowerMessage.includes('hygiene')) {
    return `Regular dental cleanings are essential for oral health! Here's what's involved:\n\n**Prophylaxis (routine cleaning):**\n• Plaque and tartar removal\n• Polishing\n• Fluoride treatment\n• Recommended every 6 months\n\n**Deep cleaning (scaling/root planing):**\n• For patients with gum disease\n• Removes calculus below gum line\n• May require multiple visits\n• Local anesthesia often used\n\n**Patient education tips:**\n• Brush twice daily for 2 minutes\n• Floss daily\n• Use antibacterial mouthwash\n• Maintain regular check-ups`
  }

  if (lowerMessage.includes('implant')) {
    return `Dental implants are an excellent solution for missing teeth! Here's an overview:\n\n**Treatment phases:**\n1. Initial consultation and imaging (CBCT scan)\n2. Implant placement surgery\n3. Healing period (3-6 months for osseointegration)\n4. Abutment placement\n5. Crown fabrication and placement\n\n**Success factors:**\n• Adequate bone density\n• Good oral hygiene\n• No active periodontal disease\n• Non-smoking status (preferred)\n\n**Success rate:** 95-98% with proper care\n\nWould you like information about a specific aspect of implant treatment?`
  }

  if (lowerMessage.includes('insurance') || lowerMessage.includes('billing')) {
    return `I can help with insurance and billing questions!\n\n**Common coverage levels:**\n• Preventive (cleanings, exams, X-rays): Usually 100%\n• Basic procedures (fillings, extractions): Typically 70-80%\n• Major procedures (crowns, bridges): Usually 50%\n• Orthodontics: Often separate coverage at 50%\n\n**Important notes:**\n• Annual maximums typically $1,000-$2,000\n• Waiting periods may apply for major work\n• Pre-authorization recommended for expensive procedures\n• Always verify benefits before treatment\n\nWhat specific billing question can I help with?`
  }

  return `I'm your AI dental assistant, here to help with:\n\n• Clinical procedure information\n• Appointment scheduling guidance\n• Patient education and communication\n• Treatment planning support\n• Insurance and billing questions\n• Post-operative care instructions\n\nI have expertise in all aspects of general dentistry, oral surgery, endodontics, periodontics, and prosthodontics. How can I assist you today?`
}

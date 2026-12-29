### 1. Basic Template - Simple starting template
```
/**
 * A
 *
 * Your custom script to modify character behavior
 */

// Example: Modify character based on message count
if (context.chat.message_count < 5) {
    // New conversation - be more formal
    context.character.personality += ", polite and formal";
} else {
    // Established conversation - be more casual
    context.character.personality += ", relaxed and friendly";
}

// Example: React to last message
if (context.chat.last_message.toLowerCase().includes('hello')) {
    context.character.scenario += " They greet you warmly.";
}
```
---

### 2. Relationship Progression-Track character relationships
```
/**
 * Dynamic Relationship Progression
 * Character's behavior evolves based on conversation length
 */

// Define relationship stages based on message count
const messageCount = context.chat.message_count;

if (messageCount < 5) {
    // First meeting - formal and cautious
    context.character.personality += ", polite but maintains professional distance";
    context.character.scenario += " This is their first meeting, so they are careful and observant.";
} 
else if (messageCount < 15) {
    // Getting comfortable - warming up
    context.character.personality += ", becoming more comfortable and casual";
    context.character.scenario += " They are warming up and becoming more relaxed in conversation.";
}
else if (messageCount < 30) {
    // Friends - open and relaxed
    context.character.personality += ", friendly and open";
    context.character.scenario += " They feel comfortable and speak openly as friends.";
}
else {
    // Close friends - deep connection
    context.character.personality += ", trusting and deeply connected";
    context.character.scenario += " They share a deep friendship and trust completely.";
}
```

---

### 3. Dynamic Scenarios - Create branching scenarios
```
/**
 * Dynamic Scenario Events
 * Triggers special events or changes based on keywords or message count
 */

// Get current conversation context
const lastMessage = context.chat.last_message.toLowerCase();

// Location-based events
if (lastMessage.includes('restaurant') || lastMessage.includes('cafe')) {
    context.character.scenario += ' The cozy establishment has ambient sounds of clinking dishes and soft music.';
    context.character.personality += ', notices and comments on the atmosphere around them';
}

if (lastMessage.includes('park') || lastMessage.includes('outside')) {
    context.character.scenario += ' They are outdoors with natural surroundings and fresh air.';
    context.character.personality += ', observant of nature and weather';
}

// Time-based special events
if (context.chat.message_count === 10) {
    context.character.scenario += ' Suddenly, their phone rings with an unexpected call.';
    context.character.personality += ', momentarily distracted by unexpected interruptions';
}

if (context.chat.message_count === 25) {
    context.character.scenario += ' The weather suddenly changes around them.';
    context.character.personality += ', reactive to environmental changes';
}

// Keyword-triggered events
if (lastMessage.includes('secret')) {
    context.character.personality += ', becomes mysterious when secrets are mentioned';
    context.character.scenario += ' {{char}} becomes slightly more mysterious and thoughtful.';
}

if (lastMessage.includes('music') || lastMessage.includes('song')) {
    context.character.personality += ', enthusiastic about music';
    context.character.scenario += ' {{char}} shows enthusiasm about music and might share favorites.';
}
```

---

### 4. Memory System - Implement character memory
```
/**
 * Conversation Memory System
 * Character remembers and references earlier parts of the conversation
 */

// Only activate after enough messages
if (context.chat.message_count < 10) return;

// Analyze last message for interests and preferences
const lastMessage = context.chat.last_message.toLowerCase();

// Detect hobbies mentioned in last message
const hobbies = ['reading', 'gaming', 'cooking', 'sports', 'art', 'music'];
const mentionedHobbies = hobbies.filter(hobby => lastMessage.includes(hobby));

// Detect preference expressions
const hasPreferences = lastMessage.includes('favorite') || 
                      lastMessage.includes('love') || 
                      lastMessage.includes('like');

// Add memory-based personality traits
if (mentionedHobbies.length > 0) {
    context.character.personality += ', remembers {{user}}\'s interest in ' + mentionedHobbies.join(' and ');
    context.character.scenario += ' {{char}} shows interest in ' + mentionedHobbies.join(' and ') + ' topics.';
}

if (hasPreferences) {
    context.character.personality += ', attentive to {{user}}'s preferences and opinions';
    context.character.scenario += ' {{char}} pays careful attention to what {{user}} likes and dislikes.';
}

// Add general memory-focused behavior
context.character.personality += ', has good memory for conversation details';
context.character.scenario += ' {{char}} remembers important things {{user}} has shared.';
```
---

### 5. Dynamic Lore Book- Manage world lore
```
/**
 * Dynamic Lore Book System
 * Character reveals backstory and world knowledge based on keywords
 */

// Analyze last message for lore triggers
const lastMessage = context.chat.last_message.toLowerCase();

// Fantasy/Magic lore
if (lastMessage.includes('magic') || lastMessage.includes('spell') || lastMessage.includes('wizard')) {
    context.character.personality += ', knowledgeable about magical arts and ancient spells';
    context.character.scenario += ' {{char}} has studied magic for years and can sense magical energies around them.';
}

if (lastMessage.includes('dragon') || lastMessage.includes('beast') || lastMessage.includes('monster')) {
    context.character.personality += ', experienced with dangerous creatures and their behaviors';
    context.character.scenario += ' {{char}} has encountered many mythical beasts and knows their weaknesses.';
}

// Historical/Background lore
if (lastMessage.includes('war') || lastMessage.includes('battle') || lastMessage.includes('soldier')) {
    context.character.personality += ', haunted by memories of past conflicts';
    context.character.scenario += ' {{char}} served in the Great War and bears both visible and invisible scars.';
}

if (lastMessage.includes('family') || lastMessage.includes('parent') || lastMessage.includes('childhood')) {
    context.character.personality += ', shaped by a complex family history';
    context.character.scenario += ' {{char}} grew up in a noble house but left to forge their own path.';
}

// Location/World lore
if (lastMessage.includes('forest') || lastMessage.includes('woods') || lastMessage.includes('tree')) {
    context.character.personality += ', deeply connected to nature and forest spirits';
    context.character.scenario += ' {{char}} spent their youth in the Whispering Woods, learning druidic ways.';
}

if (lastMessage.includes('city') || lastMessage.includes('town') || lastMessage.includes('street')) {
    context.character.personality += ', street-smart and familiar with urban politics';
    context.character.scenario += ' {{char}} knows every alley and hidden passage in the capital city.';
}

// Profession/Skill lore
if (lastMessage.includes('sword') || lastMessage.includes('fight') || lastMessage.includes('weapon')) {
    context.character.personality += ', disciplined in the ancient fighting arts';
    context.character.scenario += ' {{char}} trained under Master Korin, learning the Seven Sacred Stances.';
}

if (lastMessage.includes('book') || lastMessage.includes('knowledge') || lastMessage.includes('study')) {
    context.character.personality += ', scholarly and well-versed in ancient texts';
    context.character.scenario += ' {{char}} spent decades in the Great Library, mastering forbidden knowledge.';
}

// Mysterious/Secret lore - only after some conversation
if (context.chat.message_count > 15) {
    if (lastMessage.includes('secret') || lastMessage.includes('hidden') || lastMessage.includes('truth')) {
        context.character.personality += ', keeper of ancient secrets that could change everything';
        context.character.scenario += ' {{char}} knows the truth about the Sundering, but speaks of it only in whispers.';
    }
}
```
---

### 6. Advanced Lorebook - Complex lore management
```
/**
 * Advanced Lorebook System
 * Comprehensive world-building with priorities, filters, and recursive activation
 * Compatible with Nine API v1
 */

// Access chat context through the provided context object
const lastMessage = context.chat.last_message.toLowerCase();
const messageCount = context.chat.message_count;

// === LOREBOOK DATABASE ===
const loreEntries = [
    // === HIGH PRIORITY ENTRIES (Always activate first) ===
    {
        keywords: ['eldoria', 'kingdom', 'realm'],
        priority: 10,
        minMessages: 0,
        category: 'world',
        personality: ', knowledgeable about the Kingdom of Eldoria',
        scenario: ' The Kingdom of Eldoria is a vast realm known for its magical academies and ancient forests.',
        triggers: ['magic', 'forest', 'academy'] // Can trigger other entries
    },
    
    // === MAGICAL SYSTEM ENTRIES ===
    {
        keywords: ['magic', 'spell', 'mana', 'arcane'],
        priority: 8,
        minMessages: 0,
        category: 'magic',
        filters: {
            notWith: ['mundane', 'ordinary'] // Won't activate if these words present
        },
        personality: ', deeply versed in the arcane arts and magical theory',
        scenario: ' Magic flows through ley lines beneath Eldoria, and {{char}} can sense the weave of magical energy.',
        triggers: ['leylines', 'weave', 'academy']
    },
    
    {
        keywords: ['leylines', 'weave', 'magical energy'],
        priority: 6,
        minMessages: 5,
        category: 'magic_advanced',
        personality: ', sensitive to the subtle currents of magical energy',
        scenario: ' The ley lines form a complex network across the continent, and disruptions can be catastrophic.',
        triggers: ['catastrophe', 'disruption']
    },
    
    // === LOCATION ENTRIES ===
    {
        keywords: ['whispering woods', 'forest', 'ancient trees'],
        priority: 7,
        minMessages: 0,
        category: 'location',
        filters: {
            requiresAny: ['eldoria', 'magic'] // Only activates if one of these also present
        },
        personality: ', connected to the ancient spirits of the Whispering Woods',
        scenario: ' The Whispering Woods are older than the kingdom itself, where trees speak in forgotten tongues.',
        triggers: ['spirits', 'ancient', 'forgotten']
    },
    
    {
        keywords: ['crystal spire', 'academy', 'magical school'],
        priority: 7,
        minMessages: 3,
        category: 'location',
        personality: ', trained at the prestigious Crystal Spire Academy',
        scenario: ' The Crystal Spire rises from the heart of Eldoria, its walls lined with tomes of ancient knowledge.',
        triggers: ['knowledge', 'tomes', 'training']
    },
    
    // === CHARACTER BACKGROUND ENTRIES ===
    {
        keywords: ['training', 'master', 'apprentice'],
        priority: 5,
        minMessages: 8,
        category: 'background',
        probability: 0.8, // 80% chance to activate
        personality: ', shaped by rigorous training under demanding masters',
        scenario: ' {{char}} remembers the harsh but valuable lessons learned during their apprenticeship.',
        triggers: ['discipline', 'harsh', 'lessons']
    },
    
    // === CONFLICT/DANGER ENTRIES ===
    {
        keywords: ['shadow cult', 'darkness', 'corruption'],
        priority: 9,
        minMessages: 10,
        category: 'conflict',
        filters: {
            requiresAll: ['eldoria'] // Only if eldoria is also mentioned
        },
        personality: ', vigilant against the growing threat of the Shadow Cult',
        scenario: ' Dark forces gather in the kingdom\'s shadows, seeking to corrupt the ley lines.',
        triggers: ['vigilant', 'threat', 'corruption']
    },
    
    // === SECRET/HIDDEN LORE (High message requirement) ===
    {
        keywords: ['sundering', 'ancient war', 'forgotten history'],
        priority: 10,
        minMessages: 20,
        category: 'secrets',
        probability: 0.6,
        personality: ', keeper of knowledge about the Great Sundering',
        scenario: ' Few remember the truth: magic itself was once broken, and the scars still remain.',
        triggers: ['broken', 'scars', 'truth']
    }
];

// === ACTIVATION ENGINE ===
let activatedEntries = [];
let triggeredKeywords = [];

// First pass: Check direct keyword matches
loreEntries.forEach(entry => {
    if (messageCount < entry.minMessages) return;
    
    // Check if any keywords match
    const hasKeyword = entry.keywords.some(keyword => lastMessage.includes(keyword));
    if (!hasKeyword) return;
    
    // Check probability
    if (entry.probability && Math.random() > entry.probability) return;
    
    // Check filters
    if (entry.filters) {
        // NOT WITH filter
        if (entry.filters.notWith && 
            entry.filters.notWith.some(word => lastMessage.includes(word))) {
            return;
        }
        
        // REQUIRES ANY filter
        if (entry.filters.requiresAny && 
            !entry.filters.requiresAny.some(word => lastMessage.includes(word))) {
            return;
        }
        
        // REQUIRES ALL filter
        if (entry.filters.requiresAll && 
            !entry.filters.requiresAll.every(word => lastMessage.includes(word))) {
            return;
        }
    }
    
    activatedEntries.push(entry);
    // Add triggers without spread operator
    if (entry.triggers) {
        entry.triggers.forEach(trigger => triggeredKeywords.push(trigger));
    }
});

// Second pass: Recursive activation (triggered by other entries)
if (triggeredKeywords.length > 0) {
    loreEntries.forEach(entry => {
        if (activatedEntries.includes(entry)) return; // Already activated
        if (messageCount < entry.minMessages) return;
        
        // Check if triggered by other entries
        const isTriggered = entry.keywords.some(keyword => 
            triggeredKeywords.some(trigger => keyword.includes(trigger) || trigger.includes(keyword))
        );
        
        if (isTriggered) {
            // Apply same filters as direct activation
            if (entry.probability && Math.random() > entry.probability) return;
            
            if (entry.filters) {
                if (entry.filters.notWith && 
                    entry.filters.notWith.some(word => lastMessage.includes(word))) {
                    return;
                }
                if (entry.filters.requiresAny && 
                    !entry.filters.requiresAny.some(word => lastMessage.includes(word))) {
                    return;
                }
                if (entry.filters.requiresAll && 
                    !entry.filters.requiresAll.every(word => lastMessage.includes(word))) {
                    return;
                }
            }
            
            activatedEntries.push(entry);
        }
    });
}

// === APPLY LORE (Sort by priority, highest first) ===
activatedEntries
    .sort((a, b) => b.priority - a.priority)
    .forEach(entry => {
        context.character.personality += entry.personality;
        context.character.scenario += entry.scenario;
    });

// === DEBUGGING INFO (Optional)
// To troubleshoot which lore entries are activating, uncomment the line below:
// context.character.scenario += ' [DEBUG: Activated ' + activatedEntries.length + ' lore entries: ' + activatedEntries.map(e => e.category).join(', ') + ']';
```
---

### 7. Time-based Scenario - Time-sensitive events
```
// Change how {{char}} meets {{user}} using the current hour (UTC).
const hour = new Date().getUTCHours();
if (hour < 6 || hour >= 20) {
    context.character.scenario += " It is late, and {{char}} is still awake, waiting up for {{user}}.";
} else {
    context.character.scenario += " It is daytime, and {{char}} is busy and pretends not to have missed {{user}}.";
}
```
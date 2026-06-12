import { PrismaNeon } from "@prisma/adapter-neon"
import { PrismaClient, Level } from "@prisma/client"

interface WordData {
  english: string
  arabic: string
  level: string
}

const wordsData: WordData[] = [
  { "english": "apple", "arabic": "تفاحة", "level": "A2" },
  { "english": "book", "arabic": "كتاب", "level": "A2" },
  { "english": "cat", "arabic": "قطة", "level": "A2" },
  { "english": "dog", "arabic": "كلب", "level": "A2" },
  { "english": "elephant", "arabic": "فيل", "level": "A2" },
  { "english": "flower", "arabic": "زهرة", "level": "A2" },
  { "english": "garden", "arabic": "حديقة", "level": "A2" },
  { "english": "house", "arabic": "منزل", "level": "A2" },
  { "english": "island", "arabic": "جزيرة", "level": "A2" },
  { "english": "juice", "arabic": "عصير", "level": "A2" },
  { "english": "key", "arabic": "مفتاح", "level": "A2" },
  { "english": "lamp", "arabic": "مصباح", "level": "A2" },
  { "english": "moon", "arabic": "قمر", "level": "A2" },
  { "english": "night", "arabic": "ليل", "level": "A2" },
  { "english": "ocean", "arabic": "محيط", "level": "A2" },
  { "english": "pencil", "arabic": "قلم رصاص", "level": "A2" },
  { "english": "queen", "arabic": "ملكة", "level": "A2" },
  { "english": "river", "arabic": "نهر", "level": "A2" },
  { "english": "sun", "arabic": "شمس", "level": "A2" },
  { "english": "tree", "arabic": "شجرة", "level": "A2" },
  { "english": "umbrella", "arabic": "مظلة", "level": "A2" },
  { "english": "village", "arabic": "قرية", "level": "A2" },
  { "english": "water", "arabic": "ماء", "level": "A2" },
  { "english": "yellow", "arabic": "أصفر", "level": "A2" },
  { "english": "zero", "arabic": "صفر", "level": "A2" },
  { "english": "abandon", "arabic": "يتخلى عن", "level": "B1" },
  { "english": "benefit", "arabic": "فائدة", "level": "B1" },
  { "english": "concern", "arabic": "قلق", "level": "B1" },
  { "english": "develop", "arabic": "يطور", "level": "B1" },
  { "english": "establish", "arabic": "يؤسس", "level": "B1" },
  { "english": "frequent", "arabic": "متكرر", "level": "B1" },
  { "english": "generate", "arabic": "يولد", "level": "B1" },
  { "english": "highlight", "arabic": "يسلط الضوء", "level": "B1" },
  { "english": "identify", "arabic": "يحدد", "level": "B1" },
  { "english": "justify", "arabic": "يبرر", "level": "B1" },
  { "english": "maintain", "arabic": "يحافظ", "level": "B1" },
  { "english": "negotiate", "arabic": "يتفاوض", "level": "B1" },
  { "english": "obtain", "arabic": "يحصل على", "level": "B1" },
  { "english": "previous", "arabic": "سابق", "level": "B1" },
  { "english": "require", "arabic": "يتطلب", "level": "B1" },
  { "english": "significant", "arabic": "مهم", "level": "B1" },
  { "english": "therefore", "arabic": "لذلك", "level": "B1" },
  { "english": "various", "arabic": "متنوع", "level": "B1" },
  { "english": "widespread", "arabic": "واسع الانتشار", "level": "B1" },
  { "english": "achieve", "arabic": "يحقق", "level": "B1" }
]

async function main() {
  console.log("Seeding words...")
  const adapter = new PrismaNeon({
    connectionString: process.env.POSTGRES_URL_NON_POOLING,
  })
  const prisma = new PrismaClient({ adapter })

  for (const word of wordsData) {
    await prisma.word.upsert({
      where: { english: word.english },
      update: {},
      create: {
        english: word.english,
        arabic: word.arabic,
        level: word.level as Level,
      },
    })
  }

  console.log(`Seeded ${wordsData.length} words.`)
  await prisma.$disconnect()
}

main().catch(console.error)

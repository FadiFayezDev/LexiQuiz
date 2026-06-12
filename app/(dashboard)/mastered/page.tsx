"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2 } from "lucide-react"

interface MasteredWord {
  id: string
  wordId: string
  masteredAt: string
  word: {
    english: string
    arabic: string
    level: string
  }
}

export default function MasteredPage() {
  const [a2Words, setA2Words] = useState<MasteredWord[]>([])
  const [b1Words, setB1Words] = useState<MasteredWord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [a2Res, b1Res] = await Promise.all([
        fetch("/api/mastered?level=A2"),
        fetch("/api/mastered?level=B1"),
      ])
      if (a2Res.ok) setA2Words(await a2Res.json())
      if (b1Res.ok) setB1Words(await b1Res.json())
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mastered Words</h1>
        <p className="text-muted-foreground">
          Words you&apos;ve answered correctly 3+ times in a row
        </p>
      </div>

      <Tabs defaultValue="A2">
        <TabsList>
          <TabsTrigger value="A2">
            Level A2 ({a2Words.length})
          </TabsTrigger>
          <TabsTrigger value="B1">
            Level B1 ({b1Words.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="A2" className="mt-4">
          {a2Words.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No mastered words yet in Level A2.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {a2Words.map((mw) => (
                <Card key={mw.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{mw.word.english}</p>
                      <p className="text-sm text-muted-foreground">{mw.word.arabic}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="default" className="bg-green-600 mb-1">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Mastered
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        {mw.masteredAt
                          ? new Date(mw.masteredAt).toLocaleDateString()
                          : ""}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="B1" className="mt-4">
          {b1Words.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No mastered words yet in Level B1.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {b1Words.map((mw) => (
                <Card key={mw.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{mw.word.english}</p>
                      <p className="text-sm text-muted-foreground">{mw.word.arabic}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="default" className="bg-green-600 mb-1">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Mastered
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        {mw.masteredAt
                          ? new Date(mw.masteredAt).toLocaleDateString()
                          : ""}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

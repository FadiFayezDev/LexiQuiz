"use client"

import { cn } from "@/lib/utils"
import { Check, X } from "lucide-react"
import type { MCQOption } from "@/types"

interface MCQOptionsProps {
  options: MCQOption[]
  selectedId: string | null
  showResult: boolean
  onSelect: (optionId: string) => void
  disabled: boolean
}

export function MCQOptions({
  options,
  selectedId,
  showResult,
  onSelect,
  disabled,
}: MCQOptionsProps) {
  function getOptionClass(option: MCQOption) {
    if (!showResult) {
      if (selectedId === option.id) return "border-primary bg-primary/5"
      return "hover:border-primary/50 hover:bg-accent"
    }

    if (option.isCorrect) return "border-green-500 bg-green-50 dark:bg-green-950"
    if (selectedId === option.id && !option.isCorrect)
      return "border-destructive bg-destructive/10"
    return "opacity-50"
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onSelect(option.id)}
          disabled={disabled}
          className={cn(
            "flex items-center justify-between p-4 rounded-xl border-2 text-lg font-medium transition-all min-h-[56px]",
            "cursor-pointer disabled:cursor-default",
            getOptionClass(option)
          )}
        >
          <span>{option.arabic}</span>
          {showResult && option.isCorrect && (
            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
          )}
          {showResult && selectedId === option.id && !option.isCorrect && (
            <X className="h-5 w-5 text-destructive" />
          )}
        </button>
      ))}
    </div>
  )
}

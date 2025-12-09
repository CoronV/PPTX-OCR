"use client"

import * as React from "react"
import { Monitor, Smartphone, Download, Loader2, Image as ImageIcon, Type } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AspectRatio, ConversionMode } from "@/lib/pdf-to-pptx"
import { cn } from "@/lib/utils"

interface ConverterControlsProps {
    aspectRatio: AspectRatio
    setAspectRatio: (ratio: AspectRatio) => void
    mode: ConversionMode
    setMode: (mode: ConversionMode) => void
    onConvert: () => void
    isConverting: boolean
    hasFile: boolean
}

export function ConverterControls({
    aspectRatio,
    setAspectRatio,
    mode,
    setMode,
    onConvert,
    isConverting,
    hasFile
}: ConverterControlsProps) {
    return (
        <div className="flex flex-col items-center space-y-6 w-full max-w-xl mx-auto mt-8">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
                {/* Aspect Ratio Toggle */}
                <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-lg">
                    <button
                        onClick={() => setAspectRatio('16:9')}
                        className={cn(
                            "flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                            aspectRatio === '16:9'
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        <Monitor className="h-4 w-4" />
                        <span>16:9</span>
                    </button>
                    <button
                        onClick={() => setAspectRatio('9:16')}
                        className={cn(
                            "flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                            aspectRatio === '9:16'
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-900"
                        )}
                    >
                        <Smartphone className="h-4 w-4" />
                        <span>9:16</span>
                    </button>
                </div>

                {/* Mode Toggle */}
                <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-lg">
                    <button
                        onClick={() => setMode('visual')}
                        className={cn(
                            "flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                            mode === 'visual'
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-900"
                        )}
                        title="High fidelity, not editable"
                    >
                        <ImageIcon className="h-4 w-4" />
                        <span>Visual</span>
                    </button>
                    <button
                        onClick={() => setMode('editable')}
                        className={cn(
                            "flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                            mode === 'editable'
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-900"
                        )}
                        title="Editable text (Beta)"
                    >
                        <Type className="h-4 w-4" />
                        <span>Editable</span>
                    </button>
                </div>
            </div>

            <Button
                size="lg"
                onClick={onConvert}
                disabled={!hasFile || isConverting}
                className="w-full sm:w-auto min-w-[200px]"
            >
                {isConverting ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Converting...
                    </>
                ) : (
                    <>
                        <Download className="mr-2 h-4 w-4" />
                        Convert to PowerPoint
                    </>
                )}
            </Button>
        </div>
    )
}

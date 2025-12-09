"use client"

import * as React from "react"
import { FileUploader } from "@/components/FileUploader"
import { ConverterControls } from "@/components/ConverterControls"
import { convertPdfToPptx, type AspectRatio, type ConversionMode } from "@/lib/pdf-to-pptx"
import { FileText } from "lucide-react"

export default function Home() {
    const [file, setFile] = React.useState<File | null>(null)
    const [aspectRatio, setAspectRatio] = React.useState<AspectRatio>('16:9')
    const [mode, setMode] = React.useState<ConversionMode>('visual')
    const [isConverting, setIsConverting] = React.useState(false)
    const [progress, setProgress] = React.useState<{ current: number; total: number } | null>(null)
    const [status, setStatus] = React.useState<string>('')

    const handleConvert = async () => {
        if (!file) return

        try {
            setIsConverting(true)
            setProgress(null)
            setStatus('Starting conversion...')

            await convertPdfToPptx(
                file,
                aspectRatio,
                mode,
                (current, total) => {
                    setProgress({ current, total })
                },
                (statusUpdate) => {
                    setStatus(statusUpdate)
                }
            )

            // Reset after success (optional, or show success message)
            // setFile(null) 
        } catch (error) {
            console.error("Conversion failed:", error)
            alert("Conversion failed. Please check the console for details.")
        } finally {
            setIsConverting(false)
            setProgress(null)
            setStatus('')
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white border-b border-slate-200 py-4">
                <div className="container mx-auto px-4 flex items-center space-x-2">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <FileText className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-900">PPTX-OCR</h1>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto text-center mb-12">
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">
                        PPTX-OCR Converter
                    </h2>
                    <p className="text-lg text-slate-600">
                        Upload your PDF, choose your aspect ratio, and get an editable PPTX file with OCR support.
                    </p>
                </div>

                <FileUploader
                    onFileSelect={setFile}
                    selectedFile={file}
                />

                <ConverterControls
                    aspectRatio={aspectRatio}
                    setAspectRatio={setAspectRatio}
                    mode={mode}
                    setMode={setMode}
                    onConvert={handleConvert}
                    isConverting={isConverting}
                    hasFile={!!file}
                />

                {(progress || status) && (
                    <div className="max-w-xl mx-auto mt-8 text-center">
                        <p className="text-sm text-slate-500 font-medium mb-2">
                            {status}
                        </p>
                        {progress && (
                            <>
                                <p className="text-xs text-slate-400 mb-1">
                                    Page {progress.current} of {progress.total}
                                </p>
                                <div className="w-full bg-slate-200 rounded-full h-2.5">
                                    <div
                                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                                        style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                    ></div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </main>

            <footer className="bg-white border-t border-slate-200 py-6 mt-12">
                <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
                    <p>© 2024 PDF to PPTX Converter. All rights reserved.</p>
                </div>
            </footer>
        </div>
    )
}

"use client"

import * as React from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File as FileIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface FileUploaderProps {
    onFileSelect: (file: File | null) => void
    selectedFile: File | null
}

export function FileUploader({ onFileSelect, selectedFile }: FileUploaderProps) {
    const onDrop = React.useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0])
        }
    }, [onFileSelect])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf']
        },
        maxFiles: 1,
        multiple: false
    })

    const removeFile = (e: React.MouseEvent) => {
        e.stopPropagation()
        onFileSelect(null)
    }

    return (
        <div className="w-full max-w-xl mx-auto">
            <div
                {...getRootProps()}
                className={cn(
                    "border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors",
                    isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-slate-400",
                    selectedFile ? "bg-slate-50 border-slate-400" : ""
                )}
            >
                <input {...getInputProps()} />

                {selectedFile ? (
                    <div className="flex items-center justify-center space-x-4">
                        <div className="bg-white p-3 rounded-full shadow-sm">
                            <FileIcon className="h-8 w-8 text-blue-500" />
                        </div>
                        <div className="text-left">
                            <p className="font-medium text-slate-900">{selectedFile.name}</p>
                            <p className="text-sm text-slate-500">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={removeFile}
                            className="ml-auto text-slate-500 hover:text-red-500"
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center space-y-4">
                        <div className="bg-slate-100 p-4 rounded-full">
                            <Upload className="h-8 w-8 text-slate-500" />
                        </div>
                        <div>
                            <p className="font-medium text-slate-900">
                                Click to upload or drag and drop
                            </p>
                            <p className="text-sm text-slate-500 mt-1">
                                PDF files only (max 1 file)
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

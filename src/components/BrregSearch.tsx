import { Check, Loader2, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebounce } from '@/hooks/use-debounce'

// Types for Brreg response
export interface BrregUnit {
	organisasjonsnummer: string
	navn: string
	organisasjonsform: {
		kode: string
		beskrivelse: string
	}
	forretningsadresse?: {
		adresse: string[]
		postnummer: string
		poststed: string
		kommunenummer: string
		kommune: string
		landkode: string
		land: string
	}
	hjemmeside?: string
	naeringskode1?: {
		kode: string
		beskrivelse: string
	}
	antallAnsatte?: number
	aktivitet?: string[]
}

interface BrregSearchProps {
	onSelect: (unit: BrregUnit) => void
	onClear?: () => void
	selectedOrg?: BrregUnit | null
}

export function BrregSearch({
	onSelect,
	onClear,
	selectedOrg,
}: BrregSearchProps) {
	const [query, setQuery] = useState(selectedOrg?.navn ?? '')
	const [results, setResults] = useState<BrregUnit[]>([])
	const [loading, setLoading] = useState(false)
	const debouncedQuery = useDebounce(query, 500)

	useEffect(() => {
		const controller = new AbortController()
		async function search(searchTerm: string) {
			if (!searchTerm || searchTerm.length < 3) {
				setResults([])
				setLoading(false)
				return
			}

			setLoading(true)
			try {
				let url = ''
				const isDigits = /^\d+$/.test(searchTerm)

				if (isDigits && searchTerm.length === 9) {
					// Direct lookup
					url = `https://data.brreg.no/enhetsregisteret/api/enheter/${searchTerm}`
				} else if (!isDigits && searchTerm.length >= 3) {
					// Name search
					url = `https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(
						searchTerm,
					)}&navnMetodeForSoek=FORTLOEPENDE&size=20`
				} else {
					if (isDigits) {
						setResults([])
						setLoading(false)
						return
					}
					url = `https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(
						searchTerm,
					)}&navnMetodeForSoek=FORTLOEPENDE&size=20`
				}

				const res = await fetch(url, { signal: controller.signal })
				if (controller.signal.aborted) return
				if (!res.ok) {
					setResults([])
				} else {
					const data = await res.json()
					if (controller.signal.aborted) return
					if (data.organisasjonsnummer) {
						setResults([data])
					} else if (data._embedded?.enheter) {
						setResults(data._embedded.enheter)
					} else {
						setResults([])
					}
				}
			} catch (err) {
				if (!controller.signal.aborted) {
					console.error('Failed to search Brreg:', err)
					setResults([])
				}
			} finally {
				if (!controller.signal.aborted) setLoading(false)
			}
		}

		search(debouncedQuery)
		return () => controller.abort()
	}, [debouncedQuery])

	return (
		<div className="space-y-3">
			<Label htmlFor="organization-search" className="text-xs text-[#56677e]">
				Search organization
			</Label>
			<div className="relative">
				<Search className="absolute text-xs lg:text-md left-3 top-1/2 size-4 -translate-y-1/2 text-[#718096]" />
				<Input
					id="organization-search"
					type="text"
					placeholder="Search by name or organization number"
					className="h-9 text-xs lg:text-md lg:h-11 border-[#dce3ed] bg-white pl-10 focus-visible:border-[#2070d7] focus-visible:ring-[#2070d7]/20"
					value={query}
					onChange={(e) => {
						setQuery(e.target.value)
						onClear?.()
					}}
				/>
				{loading && (
					<div className="absolute right-3 top-3">
						<Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
					</div>
				)}
			</div>

			{query === debouncedQuery && results.length > 0 && (
				<div className="space-y-2">
					<p className="text-xs font-semibold uppercase text-[#718096] sm:hidden">
						{results.length} results
					</p>
					<div className="max-h-80 space-y-2 overflow-y-auto">
						{results.map((org) => {
							const selected =
								selectedOrg?.organisasjonsnummer === org.organisasjonsnummer
							return (
								<Button
									key={org.organisasjonsnummer}
									type="button"
									variant="outline"
									onClick={() => onSelect(org)}
									aria-pressed={selected}
									className={`h-auto min-h-16 w-full justify-between whitespace-normal rounded-lg px-4 py-3 text-left ${selected ? 'border-2 border-success/35 bg-success/[0.04]' : 'border-[#dce3ed] bg-white'}`}
								>
									<span className="min-w-0">
										<span className="block text-sm lg:text-md font-bold text-[#10274b]">
											{org.navn}
										</span>
										<span className="block text-xs font-normal text-[#718096]">
											{org.organisasjonsnummer}
											{org.forretningsadresse?.poststed
												? ` · ${org.forretningsadresse.poststed}`
												: ''}
										</span>
									</span>
									<span
										className={`ml-3 flex size-5 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-primary bg-primary text-white' : 'border-[#dce3ed]'}`}
									>
										{selected && <Check className="size-3" />}
									</span>
								</Button>
							)
						})}
					</div>
				</div>
			)}
			{query === debouncedQuery &&
				!loading &&
				results.length === 0 &&
				debouncedQuery.length >= 3 && (
					<p className="py-3 text-sm text-[#718096]">No organizations found.</p>
				)}
		</div>
	)
}

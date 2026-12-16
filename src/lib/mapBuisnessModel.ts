export const VSME_LEGAL_FORMS = {
	cooperative: 'vsme:CooperativeMember',
	other: 'vsme:OtherUndertakingsLegalFormMember',
	partnership: 'vsme:PartnershipMember',
	privateLimited: 'vsme:PrivateLimitedLiabilityUndertakingMember',
	soleProprietorship: 'vsme:SoleProprietorshipMember',
} as const

export type VsmeLegalForm =
	(typeof VSME_LEGAL_FORMS)[keyof typeof VSME_LEGAL_FORMS]

const norwegianLegalFormMap: Record<string, VsmeLegalForm> = {
	AS: VSME_LEGAL_FORMS.privateLimited,
	ENK: VSME_LEGAL_FORMS.soleProprietorship,
	ANS: VSME_LEGAL_FORMS.partnership,
	DA: VSME_LEGAL_FORMS.partnership,
	KS: VSME_LEGAL_FORMS.partnership,
	SA: VSME_LEGAL_FORMS.cooperative,
	ASA: VSME_LEGAL_FORMS.other,
	STI: VSME_LEGAL_FORMS.other,
	FLI: VSME_LEGAL_FORMS.other,
}


export function mapNorwegianLegalFormIntoVsmeTag(code?: string) {
	const normalizedCode = code?.trim().toUpperCase()

	const legalForm = normalizedCode
		? (norwegianLegalFormMap[normalizedCode] ?? VSME_LEGAL_FORMS.other)
		: VSME_LEGAL_FORMS.other

	return legalForm
}
import { useEffect, useState } from 'react'
import { useNavigate } from '@/lib/router'
import { Button } from '../components/common/Button'
import { SelectButton, ToggleGroup } from '../components/forms/FormComponents'
import { SelectModal } from '../components/forms/SelectModal'
import { useApiClient } from '../hooks/useApiClient'
import { useUpdateLastActiveScreen } from '../hooks/useUpdateLastActiveScreen'
import { useUserProfile } from '../hooks/useUserProfile'
import { useLookup } from '../hooks/useLookup'
import { showToast } from '../utils/toast'
import { RegistrationStep } from '../components/forms/RegistrationStep'
import { missingMessage } from '../utils/registrationChecks'

type GetUserResponse = {
  code: string
  status: string
  message: string
  data: {
    _id: string
    screenName?: string
    [key: string]: any
  }
}

type PickerField = 'motherTongue' | 'caste' | 'horoscope' | 'manglik'

export const SocialDetailsPage = () => {
  const navigate = useNavigate()
  const api = useApiClient()
  const { updateLastActiveScreen } = useUpdateLastActiveScreen()
  const { loading: profileLoading } = useUserProfile()
  const { fetchLookup, lookupData } = useLookup()

  const [formData, setFormData] = useState({
    maritalStatus: 'Never Married',
    motherTongue: '',
    religion: 'Hindu',
    cast: '',
    castNoBar: false,
    horoscope: '',
    manglik: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [lookupLoading, setLookupLoading] = useState(true)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [activePicker, setActivePicker] = useState<PickerField | null>(null)

  // Fetch lookup data on mount (only once)
  useEffect(() => {
    if (dataLoaded) return
    
    const loadData = async () => {
      setLookupLoading(true)
      try {
        await fetchLookup()
        setDataLoaded(true)
      } catch (error) {
        console.error('Error loading lookup data:', error)
      } finally {
        setLookupLoading(false)
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty dependency array - only run once on mount

  // Check screenName on mount and redirect if needed
  useEffect(() => {
    const checkScreenName = async () => {
      try {
        const userResponse = await api.get<GetUserResponse>('auth/getUser')
        if (userResponse.status === 'success' && userResponse.data?.screenName) {
          const screenName = userResponse.data.screenName.toLowerCase()
          const routeMap: Record<string, string> = {
            personaldetails: '/register/personaldetails',
            careerdetails: '/register/careerdetails',
            socialdetails: '/register/socialdetails',
            kycverification: '/register/srcmdetails',
            srcmdetails: '/register/srcmdetails',
            familydetails: '/register/familydetails',
            partnerpreferences: '/register/partnerpreferences',
            aboutyou: '/register/aboutyou',
            underverification: '/under-verification',
            dashboard: '/matches',
          }
          
          // If screenName is not socialdetails, redirect to correct page
          if (screenName !== 'socialdetails' && routeMap[screenName]) {
            navigate(routeMap[screenName], { replace: true })
          }
        }
      } catch (error) {
        console.error('Error checking screenName:', error)
      }
    }
    checkScreenName()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const problem = missingMessage([
      ['marital status', formData.maritalStatus],
      ['mother tongue', formData.motherTongue],
      ['religion', formData.religion],
      ['caste', formData.castNoBar || !getPickerOptions('caste').length || formData.cast],
    ])
    if (problem) {
      showToast(problem, 'error')
      return
    }
    setSubmitting(true)

    // The server also accepts a label, so a list that failed to load does not block the member.
    const codeOf = (options: Array<{ label: string; value: unknown }> | undefined, label: string) =>
      options?.find((option) => option.label === label)?.value ?? (label || undefined)

    try {
      const payload: any = {
        maritalStatus: codeOf(lookupData.maritalStatus, formData.maritalStatus),
        motherTongue: formData.motherTongue || undefined,
        religion: codeOf(lookupData.religion, formData.religion),
        cast: formData.castNoBar ? undefined : formData.cast || undefined,
        castNoBar: formData.castNoBar,
        horoscope: formData.horoscope || undefined,
        manglik: formData.manglik || undefined,
      }

      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined) delete payload[key]
      })

      const response = await api.patch<typeof payload, { status: string; code?: string; message?: string }>(
        'personalDetails',
        payload,
      )

      if (response.status === 'success' || response.code === 'CH200') {
        showToast('Social details updated successfully', 'success')
        // Aadhaar/PAN verification is switched off for now, so the next step is SRCM (was 'kycverification').
        await updateLastActiveScreen('srcmdetails')
        const userResponse = await api.get<GetUserResponse>('auth/getUser')
        if (userResponse.status === 'success' && userResponse.data?.screenName) {
          const screenName = userResponse.data.screenName.toLowerCase()
          const routeMap: Record<string, string> = {
            personaldetails: '/register/personaldetails',
            careerdetails: '/register/careerdetails',
            socialdetails: '/register/socialdetails',
            kycverification: '/register/srcmdetails',
            srcmdetails: '/register/srcmdetails',
            familydetails: '/register/familydetails',
            partnerpreferences: '/register/partnerpreferences',
            aboutyou: '/register/aboutyou',
            dashboard: '/matches',
          }
          const route = routeMap[screenName] || '/register/srcmdetails'
          navigate(route, { replace: true })
        } else {
          navigate('/register/srcmdetails', { replace: true })
        }
      } else {
        showToast(response.message || 'Failed to update social details', 'error')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update social details'
      showToast(message.replace('API ', ''), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const getPickerOptions = (field: PickerField): string[] => {
    // Map current religion label to its lookup code (e.g. "Hindu" -> "hin")
    const currentReligionCode =
      lookupData.religion?.find((r) => r.label === formData.religion)?.value ??
      formData.religion.toLowerCase().slice(0, 3)

    switch (field) {
      case 'motherTongue':
        return lookupData.motherTongue?.map((m) => m.label) || ['Hindi', 'English', 'Tamil', 'Telugu']
      case 'caste':
        return (
          lookupData.casts
            ?.filter((c) => {
              const anyCast = c as unknown as { religion?: string }
              return !anyCast.religion || anyCast.religion === currentReligionCode
            })
            .map((c) => c.label) || ['Brahmin', 'Rajput', 'Kayastha']
        )
      case 'horoscope':
        return lookupData.horoscopes?.map((h) => h.label) || ['Aries', 'Leo', 'Pisces']
      case 'manglik':
        return lookupData.manglik?.map((m) => m.label) || ['Manglik', 'Non-Manglik', 'Angshik']
      default:
        return []
    }
  }

  const getPickerValue = (field: PickerField): string => {
    switch (field) {
      case 'motherTongue':
        return lookupData.motherTongue?.find((m) => m.value === formData.motherTongue)?.label || formData.motherTongue
      case 'caste':
        return lookupData.casts?.find((c) => c.value === formData.cast)?.label || formData.cast
      case 'horoscope':
        return lookupData.horoscopes?.find((h) => h.value === formData.horoscope)?.label || formData.horoscope
      case 'manglik':
        return lookupData.manglik?.find((m) => m.value === formData.manglik)?.label || formData.manglik
    }
  }

  const setPickerValue = (value: string) => {
    if (!activePicker) return

    switch (activePicker) {
      case 'motherTongue': {
        const selected = lookupData.motherTongue?.find((m) => m.label === value)
        setFormData((prev) => ({ ...prev, motherTongue: selected?.value || value }))
        break
      }
      case 'caste': {
        const normalizedValue = value.trim().toLowerCase()
        const selected = lookupData.casts?.find(
          (c) => c.label.trim().toLowerCase() === normalizedValue,
        )
        setFormData((prev) => ({ ...prev, cast: selected?.value || value }))
        break
      }
      case 'horoscope': {
        const selected = lookupData.horoscopes?.find((h) => h.label === value)
        setFormData((prev) => ({ ...prev, horoscope: selected?.value || value }))
        break
      }
      case 'manglik': {
        const selected = lookupData.manglik?.find((m) => m.label === value)
        setFormData((prev) => ({ ...prev, manglik: selected?.value || value }))
        break
      }
    }
    setActivePicker(null)
  }

  const maritalOptions =
    lookupData.maritalStatus?.map((m) => m.label) || [
      'Never married',
      'Divorced',
      'Widowed',
      'Annulled',
      'Pending divorce',
    ]

  const religionOptions =
    lookupData.religion?.map((r) => r.label) || ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi', 'Others']

  const renderPickerModal = () => {
    if (!activePicker) return null
    const picker = activePicker
    return (
      <SelectModal
        isOpen
        title={`Select ${picker.charAt(0).toUpperCase() + picker.slice(1)}`}
        options={getPickerOptions(picker)}
        searchable
        selected={getPickerValue(picker)}
        onClose={() => setActivePicker(null)}
        onConfirm={setPickerValue}
      />
    )
  }

  if (profileLoading || lookupLoading) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl bg-white px-8 py-12 text-center shadow-sm">
          Loading your social details...
        </div>
      </section>
    )
  }

  return (
    <RegistrationStep
      step={3}
      title="Social details"
      subtitle="Your marital status, religion and mother tongue."
    >

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
            <ToggleGroup
              label="Marital Status"
              value={formData.maritalStatus}
              options={maritalOptions}
              onChange={(value) => setFormData((prev) => ({ ...prev, maritalStatus: value }))}
            />
            <SelectButton
              label="Mother Tongue"
              value={getPickerValue('motherTongue')}
              placeholder="Select mother tongue"
              onClick={() => setActivePicker('motherTongue')}
            />
            <ToggleGroup
              label="Religion"
              value={formData.religion}
              options={religionOptions}
              onChange={(value) => setFormData((prev) => ({ ...prev, religion: value, cast: '' }))}
            />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={formData.castNoBar}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, castNoBar: event.target.checked, cast: event.target.checked ? '' : prev.cast }))
                }
              />
              I am open to marry people of any caste
            </label>
            {!formData.castNoBar && (
              <SelectButton
                label="Caste"
                value={getPickerValue('caste')}
                placeholder="Select caste"
                onClick={() => setActivePicker('caste')}
              />
            )}
            <SelectButton
              label="Horoscope"
              value={getPickerValue('horoscope')}
              placeholder="Select horoscope"
              onClick={() => setActivePicker('horoscope')}
            />
            <SelectButton
              label="Manglik"
              value={getPickerValue('manglik')}
              placeholder="Select manglik"
              onClick={() => setActivePicker('manglik')}
            />
          </div>

          <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              className="min-h-11 px-3 text-sm font-semibold text-slate-500 hover:text-slate-700"
              onClick={() => navigate('/register/careerdetails', { replace: true })}
            >
              ← Back
            </button>
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Saving...' : 'Next'}
            </Button>
          </div>
        </form>

      {renderPickerModal()}
    </RegistrationStep>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScanForm } from '../../components/ScanForm'
import { analyzeMessage } from '../../lib/mockScan'
import { SAMPLE_MESSAGES } from '../../data/mockScans'

export default function Scanner() {
  const navigate = useNavigate()
  const [channel, setChannel] = useState('email')
  const [sender, setSender] = useState(SAMPLE_MESSAGES.email.sender)
  const [subject, setSubject] = useState(SAMPLE_MESSAGES.email.subject)
  const [message, setMessage] = useState(SAMPLE_MESSAGES.email.message)
  const [touched, setTouched] = useState(false)

  const canAnalyze = message.trim().length > 0

  const onAnalyze = (e) => {
    e.preventDefault()
    setTouched(true)
    if (!canAnalyze) return
    const result = analyzeMessage({ channel, sender, subject, message })
    navigate('/app/results', { state: { result } })
  }

  const onLoadSample = () => {
    const sample = SAMPLE_MESSAGES[channel]
    setSender(sample.sender)
    setSubject(sample.subject)
    setMessage(sample.message)
    setTouched(false)
  }

  const onClear = () => {
    setSender('')
    setSubject('')
    setMessage('')
    setTouched(false)
  }

  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">SCANNER</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">DEMO ANALYSIS</span>
            </div>
            <h1 className="page-h1">Know before you trust.</h1>
            <p className="page-lead">Analyze suspicious emails and SMS messages for phishing and scam indicators before you click.</p>
          </div>
        </div>
      </header>

      <section className="section-block">
        <ScanForm
          channel={channel}
          setChannel={setChannel}
          sender={sender}
          setSender={setSender}
          subject={subject}
          setSubject={setSubject}
          message={message}
          setMessage={setMessage}
          onAnalyze={onAnalyze}
          onLoadSample={onLoadSample}
          onClear={onClear}
          canAnalyze={canAnalyze}
          touched={touched}
        />
      </section>
    </div>
  )
}

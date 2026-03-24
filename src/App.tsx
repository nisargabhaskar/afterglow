import { useMemo, useState } from 'react'

type AudienceMode = 'all' | 'casual' | 'binge'
type GenreKey = 'Drama' | 'Comedy' | 'Thriller' | 'Documentary'
type DayType = 'weekday' | 'weekend'
type RetentionMode = 'episode' | 'movie'

type HourPoint = {
  hour: number
  weekday: number
  weekend: number
}

type HistogramBin = {
  start: number
  end: number
  casual: number
  binge: number
}

type GenrePoint = {
  label: string
  Drama: number
  Comedy: number
  Thriller: number
  Documentary: number
}

type RetentionPoint = {
  minute: number
  all: number
  Drama: number
  Comedy: number
  Thriller: number
  Documentary: number
}

const genreColors: Record<GenreKey, string> = {
  Drama: '#ff6b57',
  Comedy: '#ffb347',
  Thriller: '#69a7ff',
  Documentary: '#8bd3c7',
}

const genreCopy: Record<GenreKey, string> = {
  Drama: 'Longer evening sessions with steady completion.',
  Comedy: 'Short, frequent visits clustered around meal breaks.',
  Thriller: 'The sharpest retention once viewers are hooked.',
  Documentary: 'Smallest audience, strongest intentional viewing.',
}

const storySteps = [
  {
    eyebrow: 'Step 1',
    title: 'When do people watch?',
    body:
      'Daily usage starts building after work, but weekend viewing pushes much later into the night. The same people are not just watching more, they are shifting the rhythm of when they show up.',
    section: 'hero',
  },
  {
    eyebrow: 'Step 2',
    title: 'How long do they stay?',
    body:
      'Most sessions remain short and lightweight. A smaller binge-heavy audience creates the long tail, which means retention strategy matters more than raw averages suggest.',
    section: 'sessions',
  },
  {
    eyebrow: 'Step 3',
    title: 'What do they choose?',
    body:
      'Genre demand changes over the year, with thrillers rising into the fall while comedy stays reliably social and habitual. Taste is dynamic, not static.',
    section: 'genres',
  },
  {
    eyebrow: 'Step 4',
    title: 'What keeps them engaged?',
    body:
      'The first ten minutes are decisive, but once viewers cross that threshold, different genres separate quickly. Thriller holds attention best, while documentaries keep a smaller but committed audience.',
    section: 'retention',
  },
] as const

const hourlyData = generateHourlyData()
const sessionBins = generateSessionBins()
const genreTimeline = generateGenreTimeline()
const retentionEpisode = generateRetentionData('episode')
const retentionMovie = generateRetentionData('movie')

const heroStats = {
  weekdayPeak: getPeak(hourlyData, 'weekday'),
  weekendPeak: getPeak(hourlyData, 'weekend'),
  lateShift: getPeak(hourlyData, 'weekend').hour - getPeak(hourlyData, 'weekday').hour,
}

export default function App() {
  const [activeStory, setActiveStory] = useState<(typeof storySteps)[number]['section']>('hero')
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('all')
  const [selectedGenre, setSelectedGenre] = useState<GenreKey>('Thriller')
  const [retentionMode, setRetentionMode] = useState<RetentionMode>('episode')
  const [hoverHour, setHoverHour] = useState<number | null>(20)

  const sessionSummary = useMemo(() => {
    const totalCasual = sessionBins.reduce((sum, bin) => sum + bin.casual, 0)
    const totalBinge = sessionBins.reduce((sum, bin) => sum + bin.binge, 0)
    const shortShare =
      (sessionBins
        .filter((bin) => bin.end <= 30)
        .reduce((sum, bin) => sum + bin.casual + bin.binge, 0) /
        (totalCasual + totalBinge)) *
      100

    return {
      casualShare: Math.round((totalCasual / (totalCasual + totalBinge)) * 100),
      shortShare: Math.round(shortShare),
    }
  }, [])

  const currentHourPoint =
    hourlyData.find((point) => point.hour === hoverHour) ?? hourlyData[hourlyData.length - 1]

  const retentionData = retentionMode === 'episode' ? retentionEpisode : retentionMovie
  const selectedRetentionPoint = retentionData[Math.min(12, retentionData.length - 1)]

  return (
    <div className="page-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      <main className="page">
        <header className="hero-copy">
          <p className="eyebrow">Behavioral Data Story</p>
          <h1>How People Watch</h1>
          <p className="lede">
            A Netflix-style exploration of viewing behavior across time of day,
            session depth, genre preference, and retention.
          </p>
        </header>

        <section className="story-rail">
          {storySteps.map((step) => (
            <button
              key={step.section}
              className={`story-step ${activeStory === step.section ? 'active' : ''}`}
              onClick={() => setActiveStory(step.section)}
              type="button"
            >
              <span>{step.eyebrow}</span>
              <strong>{step.title}</strong>
            </button>
          ))}
        </section>

        <section className="story-panel">
          {storySteps
            .filter((step) => step.section === activeStory)
            .map((step) => (
              <div key={step.section}>
                <p className="eyebrow">{step.eyebrow}</p>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
              </div>
            ))}
        </section>

        <section className="hero-grid" id="hero">
          <article className="card chart-card chart-card-wide">
            <div className="card-header">
              <div>
                <p className="eyebrow">Viewing Patterns</p>
                <h3>Prime time starts late and weekends drift later</h3>
              </div>
              <p className="card-note">Hover across the day to compare rhythm shifts.</p>
            </div>
            <HeroLineChart
              data={hourlyData}
              hoverHour={hoverHour}
              onHoverHour={setHoverHour}
            />
            <div className="chart-foot">
              <StatChip
                label="Weekday peak"
                value={`${formatHour(heroStats.weekdayPeak.hour)} • ${heroStats.weekdayPeak.value} min`}
              />
              <StatChip
                label="Weekend peak"
                value={`${formatHour(heroStats.weekendPeak.hour)} • ${heroStats.weekendPeak.value} min`}
              />
              <StatChip label="Peak shifts later" value={`${heroStats.lateShift} hrs`} />
            </div>
          </article>

          <article className="card insight-card">
            <p className="eyebrow">Live read</p>
            <h3>{formatHour(currentHourPoint.hour)}</h3>
            <p className="insight-metric">
              {currentHourPoint.weekend - currentHourPoint.weekday > 0 ? '+' : ''}
              {currentHourPoint.weekend - currentHourPoint.weekday} min weekend lift
            </p>
            <p className="muted">
              At this hour, weekday viewers average {currentHourPoint.weekday} minutes watched
              while weekend viewers reach {currentHourPoint.weekend}.
            </p>
          </article>
        </section>

        <section className="content-grid" id="sessions">
          <article className="card chart-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Session Behavior</p>
                <h3>Short visits dominate, but binge sessions shape the tail</h3>
              </div>
              <SegmentedControl<AudienceMode>
                value={audienceMode}
                options={[
                  { value: 'all', label: 'All viewers' },
                  { value: 'casual', label: 'Casual' },
                  { value: 'binge', label: 'Binge' },
                ]}
                onChange={setAudienceMode}
              />
            </div>
            <SessionHistogram data={sessionBins} mode={audienceMode} />
            <div className="chart-foot">
              <StatChip label="Sessions under 30 min" value={`${sessionSummary.shortShare}%`} />
              <StatChip label="Casual share" value={`${sessionSummary.casualShare}%`} />
            </div>
          </article>

          <article className="card chart-card" id="genres">
            <div className="card-header">
              <div>
                <p className="eyebrow">Content Preferences</p>
                <h3>Genre mix shifts by season and reinforces audience mood</h3>
              </div>
              <GenreLegend selected={selectedGenre} onSelect={setSelectedGenre} />
            </div>
            <GenreStackedBars
              data={genreTimeline}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
            />
            <p className="muted genre-note">{genreCopy[selectedGenre]}</p>
          </article>
        </section>

        <section className="retention-section" id="retention">
          <article className="card chart-card chart-card-wide">
            <div className="card-header">
              <div>
                <p className="eyebrow">Drop-off Curve</p>
                <h3>The opening minutes decide everything</h3>
              </div>
              <div className="retention-controls">
                <SegmentedControl<RetentionMode>
                  value={retentionMode}
                  options={[
                    { value: 'episode', label: 'Episode' },
                    { value: 'movie', label: 'Movie' },
                  ]}
                  onChange={setRetentionMode}
                />
                <GenreLegend selected={selectedGenre} onSelect={setSelectedGenre} />
              </div>
            </div>
            <RetentionChart
              data={retentionData}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
            />
            <div className="chart-foot">
              <StatChip
                label="Still watching at 12 min"
                value={`${selectedRetentionPoint[selectedGenre].toFixed(0)}% ${selectedGenre.toLowerCase()}`}
              />
              <StatChip
                label="All-content average"
                value={`${selectedRetentionPoint.all.toFixed(0)}%`}
              />
            </div>
          </article>
        </section>
      </main>
    </div>
  )
}

function HeroLineChart({
  data,
  hoverHour,
  onHoverHour,
}: {
  data: HourPoint[]
  hoverHour: number | null
  onHoverHour: (hour: number) => void
}) {
  const width = 720
  const height = 320
  const padding = { top: 24, right: 20, bottom: 44, left: 20 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const maxValue = Math.max(...data.map((point) => Math.max(point.weekday, point.weekend)))

  const x = (hour: number) => padding.left + (hour / 23) * innerWidth
  const y = (value: number) => padding.top + innerHeight - (value / maxValue) * innerHeight

  const weekdayPath = buildLinePath(data.map((point) => [x(point.hour), y(point.weekday)]))
  const weekendPath = buildLinePath(data.map((point) => [x(point.hour), y(point.weekend)]))
  const activePoint = data.find((point) => point.hour === hoverHour) ?? null

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Watch time by hour of day, comparing weekday and weekend"
    >
      {[0.25, 0.5, 0.75, 1].map((tick) => (
        <line
          key={tick}
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + innerHeight - innerHeight * tick}
          y2={padding.top + innerHeight - innerHeight * tick}
          className="grid-line"
        />
      ))}
      {data.map((point) => (
        <rect
          key={point.hour}
          x={x(point.hour) - innerWidth / 46}
          y={padding.top}
          width={innerWidth / 23}
          height={innerHeight}
          fill="transparent"
          onMouseEnter={() => onHoverHour(point.hour)}
        />
      ))}
      <path d={weekdayPath} className="line-weekday" />
      <path d={weekendPath} className="line-weekend" />
      {activePoint ? (
        <>
          <line
            x1={x(activePoint.hour)}
            x2={x(activePoint.hour)}
            y1={padding.top}
            y2={height - padding.bottom}
            className="focus-line"
          />
          <circle cx={x(activePoint.hour)} cy={y(activePoint.weekday)} r="5" className="dot-weekday" />
          <circle cx={x(activePoint.hour)} cy={y(activePoint.weekend)} r="5" className="dot-weekend" />
        </>
      ) : null}
      {[0, 4, 8, 12, 16, 20, 23].map((hour) => (
        <text key={hour} x={x(hour)} y={height - 16} textAnchor="middle" className="axis-label">
          {hour === 0 ? '12a' : hour < 12 ? `${hour}a` : hour === 12 ? '12p' : `${hour - 12}p`}
        </text>
      ))}
    </svg>
  )
}

function SessionHistogram({
  data,
  mode,
}: {
  data: HistogramBin[]
  mode: AudienceMode
}) {
  const width = 540
  const height = 320
  const padding = { top: 20, right: 12, bottom: 44, left: 12 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const values = data.map((bin) => (mode === 'all' ? bin.casual + bin.binge : bin[mode]))
  const maxValue = Math.max(...values)
  const barWidth = innerWidth / data.length

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Distribution of viewing session lengths"
    >
      {[0.25, 0.5, 0.75, 1].map((tick) => (
        <line
          key={tick}
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + innerHeight - innerHeight * tick}
          y2={padding.top + innerHeight - innerHeight * tick}
          className="grid-line"
        />
      ))}
      {data.map((bin, index) => {
        const value = mode === 'all' ? bin.casual + bin.binge : bin[mode]
        const barHeight = (value / maxValue) * innerHeight
        return (
          <g key={`${bin.start}-${bin.end}`}>
            <rect
              x={padding.left + index * barWidth + 6}
              y={padding.top + innerHeight - barHeight}
              width={barWidth - 12}
              height={barHeight}
              rx="10"
              className={mode === 'binge' ? 'bar-binge' : mode === 'casual' ? 'bar-casual' : 'bar-all'}
            />
            <text
              x={padding.left + index * barWidth + barWidth / 2}
              y={height - 16}
              textAnchor="middle"
              className="axis-label"
            >
              {index % 2 === 0 ? `${bin.start}` : ''}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function GenreStackedBars({
  data,
  selectedGenre,
  onSelectGenre,
}: {
  data: GenrePoint[]
  selectedGenre: GenreKey
  onSelectGenre: (genre: GenreKey) => void
}) {
  const width = 540
  const height = 320
  const padding = { top: 24, right: 16, bottom: 46, left: 16 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const barWidth = innerWidth / data.length

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Monthly viewing share by genre"
    >
      <line
        x1={padding.left}
        x2={width - padding.right}
        y1={height - padding.bottom}
        y2={height - padding.bottom}
        className="grid-line"
      />
      {data.map((point, index) => {
        let yCursor = height - padding.bottom
        return (
          <g key={point.label}>
            {(['Drama', 'Comedy', 'Thriller', 'Documentary'] as GenreKey[]).map((genre) => {
              const segmentHeight = (point[genre] / 100) * innerHeight
              yCursor -= segmentHeight
              return (
                <rect
                  key={genre}
                  x={padding.left + index * barWidth + 10}
                  y={yCursor}
                  width={barWidth - 20}
                  height={segmentHeight}
                  rx="8"
                  fill={genreColors[genre]}
                  opacity={selectedGenre === genre ? 1 : 0.45}
                  onClick={() => onSelectGenre(genre)}
                  style={{ cursor: 'pointer' }}
                />
              )
            })}
            <text
              x={padding.left + index * barWidth + barWidth / 2}
              y={height - 16}
              textAnchor="middle"
              className="axis-label"
            >
              {point.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function RetentionChart({
  data,
  selectedGenre,
  onSelectGenre,
}: {
  data: RetentionPoint[]
  selectedGenre: GenreKey
  onSelectGenre: (genre: GenreKey) => void
}) {
  const width = 1100
  const height = 340
  const padding = { top: 24, right: 18, bottom: 46, left: 18 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const maxMinute = data[data.length - 1].minute
  const x = (minute: number) => padding.left + (minute / maxMinute) * innerWidth
  const y = (value: number) => padding.top + innerHeight - (value / 100) * innerHeight

  const allPath = buildLinePath(data.map((point) => [x(point.minute), y(point.all)]))
  const genrePaths = (['Drama', 'Comedy', 'Thriller', 'Documentary'] as GenreKey[]).map((genre) => ({
    genre,
    path: buildLinePath(data.map((point) => [x(point.minute), y(point[genre])])),
  }))

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Percent of viewers still watching over time"
    >
      {[0.2, 0.4, 0.6, 0.8, 1].map((tick) => (
        <line
          key={tick}
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + innerHeight - innerHeight * tick}
          y2={padding.top + innerHeight - innerHeight * tick}
          className="grid-line"
        />
      ))}
      <path d={allPath} className="line-all" />
      {genrePaths.map(({ genre, path }) => (
        <path
          key={genre}
          d={path}
          stroke={genreColors[genre]}
          className={selectedGenre === genre ? 'line-genre-selected' : 'line-genre-muted'}
          onClick={() => onSelectGenre(genre)}
          style={{ cursor: 'pointer' }}
        />
      ))}
      {[0, Math.round(maxMinute * 0.25), Math.round(maxMinute * 0.5), Math.round(maxMinute * 0.75), maxMinute].map(
        (minute) => (
          <text key={minute} x={x(minute)} y={height - 16} textAnchor="middle" className="axis-label">
            {minute}m
          </text>
        ),
      )}
    </svg>
  )
}

function GenreLegend({
  selected,
  onSelect,
}: {
  selected: GenreKey
  onSelect: (genre: GenreKey) => void
}) {
  return (
    <div className="legend">
      {(['Drama', 'Comedy', 'Thriller', 'Documentary'] as GenreKey[]).map((genre) => (
        <button
          key={genre}
          type="button"
          className={`legend-chip ${selected === genre ? 'selected' : ''}`}
          onClick={() => onSelect(genre)}
        >
          <span style={{ background: genreColors[genre] }} />
          {genre}
        </button>
      ))}
    </div>
  )
}

function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (value: T) => void
}) {
  return (
    <div className="segmented-control">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? 'active' : ''}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-chip">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function generateHourlyData(): HourPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const weekday =
      14 +
      48 * gaussian(hour, 21, 2.4) +
      22 * gaussian(hour, 13, 2.8) +
      8 * gaussian(hour, 8, 1.8)
    const weekend =
      16 +
      56 * gaussian(hour, 23, 2.6) +
      26 * gaussian(hour, 14, 2.6) +
      10 * gaussian(hour, 10, 2.3)

    return {
      hour,
      weekday: Math.round(weekday),
      weekend: Math.round(weekend),
    }
  })
}

function generateSessionBins(): HistogramBin[] {
  const starts = [0, 10, 20, 30, 40, 50, 60, 75, 90, 120]
  const casualValues = [76, 88, 70, 44, 26, 14, 8, 4, 2, 1]
  const bingeValues = [18, 24, 26, 28, 25, 24, 22, 20, 17, 13]

  return starts.map((start, index) => ({
    start,
    end: starts[index + 1] ?? 150,
    casual: casualValues[index],
    binge: bingeValues[index],
  }))
}

function generateGenreTimeline(): GenrePoint[] {
  return [
    { label: 'Jan', Drama: 32, Comedy: 27, Thriller: 19, Documentary: 22 },
    { label: 'Feb', Drama: 31, Comedy: 29, Thriller: 18, Documentary: 22 },
    { label: 'Mar', Drama: 29, Comedy: 30, Thriller: 19, Documentary: 22 },
    { label: 'Apr', Drama: 28, Comedy: 31, Thriller: 20, Documentary: 21 },
    { label: 'May', Drama: 29, Comedy: 30, Thriller: 21, Documentary: 20 },
    { label: 'Jun', Drama: 27, Comedy: 32, Thriller: 22, Documentary: 19 },
    { label: 'Jul', Drama: 26, Comedy: 31, Thriller: 25, Documentary: 18 },
    { label: 'Aug', Drama: 25, Comedy: 29, Thriller: 28, Documentary: 18 },
    { label: 'Sep', Drama: 24, Comedy: 27, Thriller: 31, Documentary: 18 },
    { label: 'Oct', Drama: 23, Comedy: 25, Thriller: 35, Documentary: 17 },
    { label: 'Nov', Drama: 28, Comedy: 24, Thriller: 29, Documentary: 19 },
    { label: 'Dec', Drama: 31, Comedy: 26, Thriller: 22, Documentary: 21 },
  ]
}

function generateRetentionData(mode: RetentionMode): RetentionPoint[] {
  const totalMinutes = mode === 'episode' ? 48 : 120
  const step = mode === 'episode' ? 2 : 5

  return Array.from({ length: totalMinutes / step + 1 }, (_, index) => {
    const minute = index * step
    const baseline = mode === 'episode' ? 100 - 25 * logCurve(minute, 6) - 0.33 * minute : 100 - 18 * logCurve(minute, 8) - 0.2 * minute

    return {
      minute,
      all: clamp(baseline, 28, 100),
      Drama: clamp(baseline + 4 - minute * 0.03, 30, 100),
      Comedy: clamp(baseline - 4 - minute * 0.05, 22, 100),
      Thriller: clamp(baseline + 8 - minute * 0.01, 34, 100),
      Documentary: clamp(baseline + 1 - minute * 0.015, 32, 100),
    }
  })
}

function gaussian(value: number, center: number, spread: number) {
  return Math.exp(-((value - center) ** 2) / (2 * spread ** 2))
}

function logCurve(value: number, softness: number) {
  return Math.log1p(value / softness) / Math.log(10)
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function buildLinePath(points: number[][]) {
  return points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ')
}

function formatHour(hour: number) {
  if (hour === 0) return '12:00 AM'
  if (hour < 12) return `${hour}:00 AM`
  if (hour === 12) return '12:00 PM'
  return `${hour - 12}:00 PM`
}

function getPeak(data: HourPoint[], key: DayType) {
  return data.reduce(
    (best, point) => (point[key] > best.value ? { hour: point.hour, value: point[key] } : best),
    { hour: 0, value: 0 },
  )
}

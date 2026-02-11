import './QuestionCard.css';

export default function QuestionCard({
    question, selectedAnswer, answerResult,
    onSelectAnswer, isPaused, isTransitioning,
    showHint, hintText, onHint, resultMessage,
    questionNumber, totalQuestions
}) {
    return (
        <div className={`question-card ${isTransitioning ? 'card-exit' : 'card-enter'}`}>
            {/* Question header */}
            <div className="question-header">
                <span className="question-number">
                    Question {questionNumber} of {totalQuestions}
                </span>
            </div>

            {/* Question text */}
            <div className="question-body">
                <p className="question-text">{question.question}</p>
            </div>

            {/* Options */}
            <div className="options-grid">
                {question.options.map((option, idx) => {
                    let optionClass = 'option-button';
                    if (selectedAnswer) {
                        const isCorrect = option.toLowerCase().trim() === question.answer.toLowerCase().trim();
                        if (option === selectedAnswer) {
                            optionClass += isCorrect ? ' option-correct' : ' option-wrong';
                        } else {
                            optionClass += ' option-disabled';
                        }
                    }

                    return (
                        <button
                            key={idx}
                            id={`option-${idx}`}
                            className={optionClass}
                            onClick={() => onSelectAnswer(option)}
                            disabled={!!selectedAnswer || isPaused}
                        >
                            <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                            <span className="option-text">{option}</span>
                        </button>
                    );
                })}
            </div>

            {/* Hint */}
            <div className="question-footer">
                {showHint && (
                    <div className="hint-bubble">
                        <span className="hint-icon">💡</span>
                        <span className="hint-text">{hintText}</span>
                    </div>
                )}

                {resultMessage && (
                    <div className={`result-msg ${answerResult === 'correct' ? 'result-correct' : 'result-wrong'}`}>
                        {resultMessage}
                    </div>
                )}

                {!selectedAnswer && !showHint && (
                    <button
                        id="hint-btn"
                        className="hint-btn"
                        onClick={onHint}
                        disabled={isPaused}
                    >
                        💡 Use Hint (-5s)
                    </button>
                )}
            </div>
        </div>
    );
}

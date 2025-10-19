import { useState } from 'react';
import { CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { QuizQuestion } from '@/data/courses';

interface QuizProps {
  questions: QuizQuestion[];
  onComplete: (passed: boolean) => void;
  passingScore?: number;
}

export const Quiz = ({ questions, onComplete, passingScore = 70 }: QuizProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  
  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: answerIndex });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateResults = () => {
    const correctAnswers = questions.filter(
      (q, index) => selectedAnswers[index] === q.correctAnswer
    ).length;
    const score = (correctAnswers / questions.length) * 100;
    setShowResults(true);
    const passed = score >= passingScore;
    setTimeout(() => onComplete(passed), 2000);
  };

  const getScore = () => {
    const correctAnswers = questions.filter(
      (q, index) => selectedAnswers[index] === q.correctAnswer
    ).length;
    return (correctAnswers / questions.length) * 100;
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isAnswered = selectedAnswers[currentQuestion] !== undefined;
  const isLastQuestion = currentQuestion === questions.length - 1;

  if (showResults) {
    const score = getScore();
    const passed = score >= passingScore;
    const correctCount = questions.filter(
      (q, index) => selectedAnswers[index] === q.correctAnswer
    ).length;

    return (
      <Card className="border-2">
        <CardContent className="p-8 text-center">
          <div className="mb-6 flex justify-center">
            {passed ? (
              <Trophy className="h-20 w-20 text-yellow-500" />
            ) : (
              <XCircle className="h-20 w-20 text-destructive" />
            )}
          </div>
          <h2 className="mb-2 text-3xl font-bold">
            {passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h2>
          <p className="mb-6 text-muted-foreground">
            You scored {score.toFixed(0)}% ({correctCount} out of {questions.length} correct)
          </p>
          <div className="mb-6">
            <Progress value={score} className="h-4" />
          </div>
          <p className="text-sm text-muted-foreground">
            {passed
              ? 'You have successfully completed the quiz and can proceed to the next part.'
              : `You need ${passingScore}% to pass. Please try again.`}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="mb-4 flex items-center justify-between">
          <CardTitle>Quiz</CardTitle>
          <span className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-4 text-lg font-semibold">{question.question}</h3>
          <RadioGroup
            value={selectedAnswers[currentQuestion]?.toString()}
            onValueChange={(value) => handleAnswerSelect(parseInt(value))}
          >
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-3 rounded-lg border p-4 transition-colors hover:bg-muted">
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label
                  htmlFor={`option-${index}`}
                  className="flex-1 cursor-pointer text-sm"
                >
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex items-center justify-between border-t pt-6">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>
          <Button onClick={handleNext} disabled={!isAnswered}>
            {isLastQuestion ? (
              <>
                Submit Quiz
                <CheckCircle2 className="ml-2 h-4 w-4" />
              </>
            ) : (
              'Next Question'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

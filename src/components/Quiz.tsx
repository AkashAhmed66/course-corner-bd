import { useState } from 'react';
import { CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { QuizQuestion, QuizQuestionType } from '@/types/course';

interface QuizProps {
  questions: QuizQuestion[];
  onComplete: (passed: boolean) => void;
  passingScore?: number;
}

export const Quiz = ({ questions, onComplete, passingScore = 70 }: QuizProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number[]>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: [answerIndex] });
  };

  const handleMultiAnswerToggle = (answerIndex: number, checked: boolean) => {
    const currentAnswers = selectedAnswers[currentQuestion] ?? [];

    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion]: checked
        ? Array.from(new Set([...currentAnswers, answerIndex])).sort((left, right) => left - right)
        : currentAnswers.filter((selectedAnswer) => selectedAnswer !== answerIndex),
    });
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

  const getQuestionType = (question: QuizQuestion): QuizQuestionType => {
    if (question.questionType === 'yes_no' || question.questionType === 'single_answer' || question.questionType === 'multiple_answer') {
      return question.questionType;
    }

    if (Array.isArray(question.correctAnswers) && question.correctAnswers.length > 1) {
      return 'multiple_answer';
    }

    return 'single_answer';
  };

  const getCorrectAnswers = (question: QuizQuestion): number[] => {
    if (Array.isArray(question.correctAnswers) && question.correctAnswers.length > 0) {
      return Array.from(new Set(question.correctAnswers.map((answer) => Number(answer)).filter((answer) => Number.isInteger(answer)))).sort((left, right) => left - right);
    }

    if (typeof question.correctAnswer === 'number') {
      return [question.correctAnswer];
    }

    return [];
  };

  const areAnswersEqual = (selected: number[] = [], correct: number[] = []) => {
    if (selected.length !== correct.length) {
      return false;
    }

    const sortedSelected = [...selected].sort((left, right) => left - right);
    const sortedCorrect = [...correct].sort((left, right) => left - right);

    return sortedSelected.every((answer, index) => answer === sortedCorrect[index]);
  };

  const formatAnswers = (question: QuizQuestion, answers: number[]) => {
    if (answers.length === 0) {
      return 'No answer';
    }

    return answers.map((answer) => question.options[answer] ?? `Option ${answer + 1}`).join(', ');
  };

  const calculateResults = () => {
    const correctAnswers = questions.filter((question, index) => areAnswersEqual(selectedAnswers[index] ?? [], getCorrectAnswers(question))).length;
    const score = (correctAnswers / questions.length) * 100;
    setShowResults(true);
    const passed = score >= passingScore;
    setTimeout(() => onComplete(passed), 2000);
  };

  const getScore = () => {
    const correctAnswers = questions.filter((question, index) => areAnswersEqual(selectedAnswers[index] ?? [], getCorrectAnswers(question))).length;
    return (correctAnswers / questions.length) * 100;
  };

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const questionType = getQuestionType(question);
  const isAnswered = (selectedAnswers[currentQuestion] ?? []).length > 0;
  const isLastQuestion = currentQuestion === questions.length - 1;

  if (showResults) {
    const score = getScore();
    const passed = score >= passingScore;
    const correctCount = questions.filter((item, index) => areAnswersEqual(selectedAnswers[index] ?? [], getCorrectAnswers(item))).length;

    return (
      <Card className="border-2">
        <CardContent className="space-y-6 p-8 text-center">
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

          <div className="space-y-4 text-left">
            <h3 className="text-base font-semibold">Review answers</h3>
            <div className="space-y-3">
              {questions.map((item, index) => {
                const itemCorrectAnswers = getCorrectAnswers(item);
                const itemSelectedAnswers = selectedAnswers[index] ?? [];
                const itemPassed = areAnswersEqual(itemSelectedAnswers, itemCorrectAnswers);

                return (
                  <div
                    key={index}
                    className={`rounded-lg border p-4 ${itemPassed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">Question {index + 1}</p>
                        <p className="text-sm text-foreground">{item.question}</p>
                      </div>
                      <Badge variant={itemPassed ? 'default' : 'destructive'}>{itemPassed ? 'Correct' : 'Incorrect'}</Badge>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p>Your answer: {formatAnswers(item, itemSelectedAnswers)}</p>
                      <p>Correct answer: {formatAnswers(item, itemCorrectAnswers)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">{question.question}</h3>
              <p className="text-sm text-muted-foreground">
                {questionType === 'multiple_answer' ? 'Select all correct answers.' : 'Select one answer.'}
              </p>
            </div>
            <Badge variant="outline">
              {questionType === 'yes_no' ? 'Yes / No' : questionType === 'multiple_answer' ? 'Multiple answer' : 'Single answer'}
            </Badge>
          </div>

          {questionType === 'multiple_answer' ? (
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <div key={index} className="flex items-center justify-between gap-3 rounded-lg border p-4 transition-colors hover:bg-muted">
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-sm">
                    {option}
                  </Label>
                  <Checkbox
                    id={`option-${index}`}
                    checked={(selectedAnswers[currentQuestion] ?? []).includes(index)}
                    onCheckedChange={(checked) => handleMultiAnswerToggle(index, checked === true)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <RadioGroup
              value={selectedAnswers[currentQuestion]?.[0]?.toString()}
              onValueChange={(value) => handleAnswerSelect(parseInt(value, 10))}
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
          )}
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

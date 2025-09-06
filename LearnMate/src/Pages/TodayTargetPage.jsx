import React, { useState, useEffect } from "react";
import { Plus, Trash2, Check, Clock, Target, TrendingUp } from "lucide-react";
import Navbar from "../Components/Navbar";
import { useFirebase } from "../Context/Firebase";

const TodayTargetPage = () => {
  const firebase = useFirebase();
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null); // "delete" or "clear"
  const [selectedTodo, setSelectedTodo] = useState(null); // for delete

  // ✅ Open modal
  const openModal = (action, todo = null) => {
    setModalAction(action);
    setSelectedTodo(todo);
    setIsModalOpen(true);
  };

  // ✅ Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTodo(null);
    setModalAction(null);
  };

  const confirmModalAction = async () => {
    if (modalAction === "delete" && selectedTodo) {
      await firebase.deleteTodo(selectedTodo.docId);
      setTodos((prev) => prev.filter((t) => t.docId !== selectedTodo.docId));
    } else if (modalAction === "clear") {
      todos.forEach(async (todo) => {
        if (todo.completed) await firebase.deleteTodo(todo.docId);
      });
      setTodos((prev) => prev.filter((t) => !t.completed));
    }
    closeModal();
  };

  useEffect(() => {
    if (!firebase.isLoggedIn) return;

    const today = new Date().toISOString().split("T")[0];

    firebase.saveDailyProgress(
      todos.length,
      todos.filter((t) => t.completed).length,
      todos.filter((t) => !t.completed).length,
      todos.length
        ? Math.round(
            (todos.filter((t) => t.completed).length / todos.length) * 100
          )
        : 0,
      today
    );
  }, [todos, firebase]);

  const clearAllTodos = async () => {
    for (const todo of todos) {
      await firebase.deleteTodo(todo.docId);
    }
    setTodos([]);
  };

  useEffect(() => {
    const scheduleMidnightClear = () => {
      const now = new Date();
      const msUntilMidnight =
        new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;

      return setTimeout(async () => {
        await clearAllTodos();
        scheduleMidnightClear(); // 🔁 reschedule for next day
      }, msUntilMidnight);
    };

    const timeout = scheduleMidnightClear();

    return () => clearTimeout(timeout);
  }, [todos]);

  useEffect(() => {
    if (!firebase?.subscribeTodos) return;

    const unsubscribe = firebase.subscribeTodos((todosArr) => {
      setTodos(todosArr);
    });

    return () => unsubscribe(); // cleanup on unmount
  }, [firebase]);
  // ✅ Fetch todos from Firestore on mount
  useEffect(() => {
    const fetchTodos = async () => {
      if (!firebase?.listAllTodos) return; // ✅ guard against undefined
      const snapshot = await firebase.listAllTodos();
      if (!snapshot) return; // ✅ guard against null
      const todosArr = snapshot.docs.map((doc) => ({
        docId: doc.id,
        ...doc.data(),
      }));
      setTodos(todosArr);
    };

    fetchTodos();
  }, [firebase]);

  // ✅ Add new todo to Firestore
  const addTodo = async (e) => {
    e.preventDefault();
    if (inputValue.trim() === "") return;

    // ✅ Pass text and completed=false
    await firebase.handleCreateTodo(inputValue.trim(), false);

    setInputValue(""); // clear input after adding
  };

  // ✅ Toggle todo completion (Optimistic Update)
  const toggleTodo = async (docId, currentStatus) => {
    // 1️⃣ Update UI immediately
    setTodos((prev) =>
      prev.map((t) =>
        t.docId === docId ? { ...t, completed: !currentStatus } : t
      )
    );

    // 2️⃣ Update Firestore in background
    await firebase.toggleTodoStatus(docId, !currentStatus);
  };

  // ✅ Delete todo
  const deleteTodo = async (docId) => {
    await firebase.deleteTodo(docId);
    setTodos((prev) => prev.filter((t) => t.docId !== docId));
  };

  // Clear completed
  const clearCompleted = () => {
    todos.forEach(async (todo) => {
      if (todo.completed) await deleteTodo(todo.docId);
    });
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Statistics
  const totalTasks = todos.length;
  const completedTasks = todos.filter((todo) => todo.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleKeyPress = (e) => {
    if (e.key === "Enter") addTodo(e);
  };

  return (
    <div>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br bg-[#EEFBF2] p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
              <Target className="text-blue-600" />
              Daily <span className="text-[#2F9355]">Todo</span> Manager
            </h1>
            <p className="text-gray-600">{currentDate}</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Tasks
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {totalTasks}
                  </p>
                </div>
                <div className="p-2 bg-blue-100 rounded-full">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {pendingTasks}
                  </p>
                </div>
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {completedTasks}
                  </p>
                </div>
                <div className="p-2 bg-green-100 rounded-full">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Progress</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {progressPercentage}%
                  </p>
                </div>
                <div className="p-2 bg-purple-100 rounded-full">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-800">
                Daily Progress
              </h3>
              <span className="text-sm font-medium text-gray-600">
                {progressPercentage}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 relative overflow-hidden">
              <div
                className="bg-green-600 h-full rounded-full transition-all duration-500 ease-out relative"
                style={{ width: `${progressPercentage}%` }}
              >
                <div className="absolute inset-0 bg-white opacity-20"></div>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Add Todo Input */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Input */}
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a new task for today..."
                className="w-full sm:flex-1 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              {/* Button */}
              <button
                onClick={addTodo}
                className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-[#2F9355] text-white rounded-lg hover:bg-green-700 transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>
          </div>

          {/* Todo List */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:gap-0 sm:justify-between sm:items-center">
              {/* Heading */}
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 text-center sm:text-left">
                Today's Tasks
              </h3>

              {/* Button (only shows if tasks are completed) */}
              {completedTasks > 0 && (
                <button
                  onClick={() => openModal("clear")}
                  className="w-full sm:w-auto px-4 py-2 text-sm sm:text-base bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
                >
                  Clear All Completed Tasks
                </button>
              )}
            </div>

            <div className="p-4 sm:p-6">
              {todos.length === 0 ? (
                <div className="text-center py-10 sm:py-12">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Target className="w-7 h-7 sm:w-8 sm:h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-base sm:text-lg mb-1 sm:mb-2">
                    No tasks yet
                  </p>
                  <p className="text-gray-400 text-sm sm:text-base">
                    Add a task above to get started with your daily goals!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todos.map((todo) => (
                    <div
                      key={todo.docId}
                      className={`flex flex-row sm:flex-row sm:items-center gap-3 p-3 sm:p-4 rounded-lg border transition-all duration-200 ${
                        todo.completed
                          ? "bg-green-50 border-green-200"
                          : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleTodo(todo.docId, todo.completed)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
                          todo.completed
                            ? "bg-green-500 border-green-500 text-white"
                            : "border-gray-300 hover:border-green-400"
                        }`}
                      >
                        {todo.completed && <Check className="w-3 h-3" />}
                      </button>

                      {/* Task text */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium break-words transition-all duration-200 ${
                            todo.completed
                              ? "text-green-700 line-through"
                              : "text-gray-800"
                          }`}
                        >
                          {todo.text}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">
                          Added: {todo.createdAt}
                        </p>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={() => openModal("delete", todo)}
                        className="self-start sm:self-auto p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* ✅ Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              {/* Blurred background */}
              jsx
              <div
                className="absolute inset-0 bg-opacity-5 backdrop-blur-sm"
                onClick={closeModal}
              ></div>
              {/* Modal content */}
              <div
                className="bg-white rounded-xl p-6 z-10 w-11/12 max-w-md text-center"
                style={{
                  boxShadow:
                    "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)",
                }}
              >
                <h2 className="text-xl font-semibold mb-4">Are you sure?</h2>
                <p className="text-gray-600 mb-6">
                  This action will affect your daily progress result.
                </p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmModalAction}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodayTargetPage;

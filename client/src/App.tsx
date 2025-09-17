import React from 'react'
import './App.css'
import axios from 'axios'
import { CircleAlert, PenLine, Trash } from 'lucide-react'
import { LoadingOutlined } from '@ant-design/icons'
import { Modal, Spin } from 'antd'

interface Todo {
  id: number
  name: string
  status: boolean
}

function App() {
  const [todoList, setTodoList] = React.useState<Todo[]>([])
  const [openModalDel, setOpenModalDel] = React.useState(false)
  const [openModalEdit, setOpenModalEdit] = React.useState(false)
  const [ID, setID] = React.useState<number | null>(null)
  const [errorMess, setErrorMess] = React.useState(false)
  const [errorMessValid, setErrorMessValid] = React.useState(false)
  const [validate, setValidate] = React.useState<'none' | 'same'>('none')
  const [loading, setLoading] = React.useState(true)
  const [inputVal, setInputVal] = React.useState('')
  const [editVal, setEditVal] = React.useState('')
  const fetchData = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/todoList`)
      setTodoList(response.data)
    } catch (error) {
      console.log('Error: ', error)
    } finally {
      setLoading(false)
    }
  }
  const handleDelete = async () => {
    if (ID === null) return
    try {
      await axios.delete(`http://localhost:8080/todoList/${ID}`)
      setOpenModalDel(false)
      setID(null)
      fetchData()
    } catch (error) {
      console.log('Lỗi xoá công việc: ', error)
    }
  }
  const handleAdd = async () => {
    if (!inputVal) {
      setErrorMess(true)
      setValidate('none')
      return
    }
    if (todoList.find((todo) => todo.name === inputVal)) {
      setErrorMess(true)
      setValidate('same')
      setInputVal('')
      return
    }
    const newTask: Todo = { id: Date.now(), name: inputVal, status: false }
    try {
      await axios.post(`http://localhost:8080/todoList`, newTask)
      setInputVal('')
      setErrorMess(false)
      fetchData()
    } catch (error) {
      console.log('Lỗi thêm công việc: ', error)
    }
  }
  const handleEdit = async () => {
    if (!editVal) {
      setErrorMessValid(true)
      setValidate('none')
      return
    }
    if (todoList.find((todo) => todo.name === editVal)) {
      setErrorMessValid(true)
      setValidate('same')
      return
    }
    try {
      await axios.patch(`http://localhost:8080/todoList/${ID}`, { name: editVal })
      setOpenModalEdit(false)
      setEditVal('')
      fetchData()
    } catch (error) {
      console.log('Lỗi cập nhật công việc: ', error)
    }
  }
  React.useEffect(() => {
    fetchData()
  }, [])
  return (
    <div className="w-[100vw] h-[100vh] flex justify-center items-center">
      <Spin spinning={loading} size="large" tip="Đang tải dữ liệu" indicator={<LoadingOutlined spin />}>
        <div className="w-[400px] border-gray-100 flex flex-col gap-6 p-5">
          <header>
            <h2 className="font-medium text-center text-[20px] p-4">
              Quản lý công việc
            </h2>
            <div className="flex flex-col gap-3 p-3 rounded shadow-lg border border-gray-100">
              <input
                value={inputVal}
                onChange={(event) => setInputVal(event.target.value)}
                className="w-full px-2 py-1 border rounded border-gray-300 outline-none"
                type="text"
                placeholder="Nhập tên công việc"
              />
              {errorMess && (
                <p className="text-[14px] text-red-500">
                  {validate === 'none'
                    ? 'Tên công việc không được để trống'
                    : 'Tên công việc không được trùng'}
                </p>
              )}
              <button
                onClick={handleAdd}
                className="p-1 bg-[#2563eb] text-white rounded cursor-pointer"
              >
                Thêm công việc
              </button>
            </div>
          </header>
          <main>
            <div className="flex justify-between gap-3 p-3 rounded shadow-lg border border-gray-100">
              <button className="px-2 py-1 rounded border border-gray-300" style={{background:"blue", color:"white"}}>Tất cả</button>
              <button className="px-2 py-1 rounded border border-gray-300">Hoàn thành</button>
              <button className="px-2 py-1 rounded border border-gray-300">Đang thực hiện</button>
            </div>
            <div className="flex gap-3 p-3 rounded shadow-lg border border-gray-100 mt-6">
              <ul className="w-full max-h-[240px] overflow-auto pr-2">
                {todoList.map((todo) => (
                  <li
                    key={todo.id}
                    className="border border-gray-300 rounded flex justify-between items-center w-full mt-3 px-2 py-1"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={todo.status}
                        onChange={async (e) => {
                          await axios.patch(
                            `http://localhost:8080/todoList/${todo.id}`,
                            { status: e.target.checked }
                          )
                          fetchData()
                        }}
                        className="cursor-pointer"
                      />
                      <span className={todo.status ? 'line-through' : ''}>{todo.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setOpenModalEdit(true)
                          setID(todo.id)
                          setEditVal(todo.name)
                        }}
                        className="text-orange-400 cursor-pointer outline-none"
                      >
                        <PenLine size={18} />
                      </button>
                      <button
                        onClick={() => {
                          setOpenModalDel(true)
                          setID(todo.id)
                        }}
                        className="text-red-500 cursor-pointer outline-none"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </main>
          <footer className="flex justify-between items-center text-[14px]">
            <button className="px-3 py-2 rounded bg-red-400 text-white cursor-pointer">
              Xoá công việc hoàn thành
            </button>
            <button className="px-3 py-2 rounded bg-red-400 text-white cursor-pointer">
              Xoá tất cả công việc
            </button>
          </footer>
        </div>
      </Spin>
      <Modal
        title="Xác nhận"
        open={openModalDel}
        onOk={handleDelete}
        onCancel={() => {
          setOpenModalDel(false)
          setID(null)
        }}
        okButtonProps={{ style: { background: 'red' } }}
        okText="Xoá"
        cancelText="Huỷ"
      >
        <div className="flex gap-4 text-[16px] items-center">
          <div className="text-red-500">
            <CircleAlert size={42} />
          </div>
          <p>
            Bạn có chắc chắn muốn xoá công việc{' '}
            <span className="font-medium text-[17px]">
              {todoList.find((todo) => todo.id === ID)?.name || 'Not Found'}
            </span>{' '}
            không?
          </p>
        </div>
      </Modal>
      <Modal
        title="Sửa công việc"
        open={openModalEdit}
        onOk={handleEdit}
        onCancel={() => {
          setOpenModalEdit(false)
          setID(null)
          setErrorMessValid(false)
        }}
      >
        <input
          type="text"
          className="w-full border border-gray-300 rounded outline-none px-2 py-1"
          value={editVal}
          onChange={(event) => setEditVal(event.target.value)}
        />
      </Modal>
    </div>
  )
}

export default App

















// import { useEffect, useState, type ChangeEvent } from "react";
// import Loading from "./apis/Loading";

// export default function UserList() {
//   const [users, setUsers] = useState<any[]>([]);
//   const [searchName, setSearchName] = useState("");

//   // Lấy tất cả user
//   const getAll = async () => {
//     const res = await fetch("http://localhost:8080/user");
//     const data = await res.json();
//     setUsers(data);
//   };

//   // Tìm kiếm theo tên
//   const searchByName = async () => {
//     if (!searchName.trim()) {
//       getAll();
//       return;
//     }
//     const res = await fetch(
//       `http://localhost:8080/user?name_like=${encodeURIComponent(searchName)}`
//     );
//     const data = await res.json();
//     setUsers(data);
//   };

//   // Sắp xếp theo tên (A → Z)
//   const sortByNameAsc = async () => {
//     const res = await fetch("http://localhost:8080/user?_sort=name&_order=asc");
//     const data = await res.json();
//     setUsers(data);
//   };

//   useEffect(() => {
//     getAll();
//   }, []);

//   return (
//     <div>
//       <h1>Danh sách người dùng</h1>
//       <Loading></Loading>
//       <input
//         type="text"
//         value={searchName}
//         onChange={(e: ChangeEvent<HTMLInputElement>) =>
//           setSearchName(e.target.value)
//         }
//         placeholder="Nhập tên cần tìm"
//       />
//       <button onClick={searchByName}>Tìm kiếm</button>
//       <button onClick={sortByNameAsc}>Sắp xếp</button>

//       {users.map((user) => (
//         <div key={user.id}>
//           <ul>
//             <li>tên: {user.name}_tuổi: {user.age}</li>
//           </ul>
//         </div>
//       ))}
//     </div>
//   );
// }
